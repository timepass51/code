const express = require('express')       // express is a function
const mongoose = require('mongoose')     // mongoose for MongoDB
const app = express()                    // app is an object

// ------- Middlewares -------
app.use(express.static('taskApp'))       // Serve HTML/JS files from taskApp folder
app.use(express.urlencoded())            // Parse form data
app.use(express.json())                  // Parse JSON body data

// ------- MongoDB Connection -------
mongoose.connect('mongodb://localhost:27017/taskDB')
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err))

// ------- Schema with Validation (All fields required) -------
// Status must follow order: Started → In Progress → Completed
const taskSchema = new mongoose.Schema({
    taskID:   { type: String, required: true },
    taskName: { type: String, required: true },
    status:   {
        type: String,
        required: true,
        enum: ['Started', 'In Progress', 'Completed']
    }
})

// Model → creates 'tasks' collection in MongoDB
const Task = mongoose.model('Task', taskSchema)

// ------- Route: Serve HTML Page -------
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/taskApp/view.html')
})

// ------- API 1: Read All Tasks (GET) -------
app.get('/api/taskData', (req, res) => {
    Task.find()
    .then(tasks => res.send(tasks))
    .catch(err => res.json({ message: err }))
})

// ------- API 2: Insert New Task (POST) -------
app.post('/api/addTask', (req, res) => {
    const taskData = req.body   // { taskID, taskName, status }

    const newTask = new Task(taskData)
    newTask.save()
    .then(() => res.json({ message: 'Task Added' }))
    .catch(err => res.json({ message: err.message }))
})

// ------- API 3: Delete Task (DELETE) -------
app.delete('/api/deleteTask/:id', (req, res) => {
    const id = req.params.id     // taskID from URL

    Task.findOneAndDelete({ taskID: id })
    .then(result => {
        if(result){
            res.json({ message: 'Task Deleted' })
        } else {
            res.json({ message: 'Task Not Found' })
        }
    })
    .catch(err => res.json({ message: err }))
})

// ------- API 4: Update Task Status in Order (PUT) -------
// Status order: 1.Started → 2.In Progress → 3.Completed
app.put('/api/updateTask/:id', (req, res) => {
    const id = req.params.id
    const updatedTask = req.body

    Task.findOneAndUpdate(
        { taskID: id },          // Find by taskID
        updatedTask,             // New data from request body
        { new: true, runValidators: true }
    )
    .then(result => {
        if(result){
            res.json({ message: 'Task Updated' })
        } else {
            res.json({ message: 'Task Not Found' })
        }
    })
    .catch(err => res.json({ message: err.message }))
})

// ------- Start Server -------
app.listen(4000, () => {
    console.log("Server is running on PORT 4000")
})