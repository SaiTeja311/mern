const asyncHandler = require('express-async-handler');
const Task = require('../models/Task');

const getTasks = asyncHandler(async (req, res) => {
    const { status, priority, search, sort, page = 1, limit = 10 } = req.query;
    const query = { user: req.user.id };

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (search) query.title = { $regex: search, $options: 'i' };

    const sortOptions = {};
    if (sort === 'dueDate') sortOptions.dueDate = 1;
    if (sort === 'priority') sortOptions.priority = -1; // Assuming High(3) to Low(1) mapping logic if converted to numbers, but string sort works alphabetically. For robust enum sort, aggregation is better. We will use standard string sort here.

    const skip = (Number(page) - 1) * Number(limit);
    const tasks = await Task.find(query).sort(sortOptions).skip(skip).limit(Number(limit));
    const total = await Task.countDocuments(query);

    res.status(200).json({ tasks, page: Number(page), pages: Math.ceil(total / Number(limit)), total });
});

const createTask = asyncHandler(async (req, res) => {
    const { title, description, status, priority, dueDate } = req.body;
    if (!title || !description || !dueDate) {
        res.status(400); throw new Error('Please provide title, description, and due date');
    }
    const task = await Task.create({ user: req.user.id, title, description, status, priority, dueDate });
    res.status(201).json(task);
});

const updateTask = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);
    if (!task) { res.status(404); throw new Error('Task not found'); }
    if (task.user.toString() !== req.user.id) { res.status(401); throw new Error('User not authorized'); }
    
    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(updatedTask);
});

const deleteTask = asyncHandler(async (req, res) => {
    const task = await Task.findById(req.params.id);
    if (!task) { res.status(404); throw new Error('Task not found'); }
    if (task.user.toString() !== req.user.id) { res.status(401); throw new Error('User not authorized'); }
    
    await task.deleteOne();
    res.status(200).json({ id: req.params.id });
});

module.exports = { getTasks, createTask, updateTask, deleteTask };