// ------- Application Module -------
let taskModule = angular.module('taskApp', [])

// ------- Controller with $scope and $http -------
taskModule.controller('taskCtrl', ($scope, $http) => {

    $scope.newTask = {}         // Model bound to form inputs
    $scope.editStat = false     // false = Add mode | true = Edit mode
    $scope.searchStatus = ''    // Filter: bound to status dropdown
    $scope.sortField = ''       // Sort: field name (taskName)
    $scope.sortReverse = false  // Sort: false=Asc, true=Desc

    // ------- Pagination Variables -------
    $scope.currentPage = 0      // Tracks current page (0-indexed)
    $scope.pageSize = 5         // Show 5 tasks per page

    // ------- HTTP Service: Read All Tasks -------
    // Calls GET /api/taskData and stores result in $scope.task
    $scope.readTask = () => {
        $http.get('/api/taskData').then((response) => {
            $scope.task = response.data   // Array of task objects from MongoDB
            $scope.currentPage = 0        // Reset to first page on reload
        })
    }
    $scope.readTask()   // Call on page load

    // ------- Function: Add New Task -------
    // Calls POST /api/addTask with form data
    $scope.addNewTask = (newTask) => {
        $http.post('/api/addTask', $scope.newTask).then((response) => {
            $scope.msg = response.data.message   // Show success/error message
            $scope.readTask()                    // Refresh task list
        })
    }

    // ------- Function: Delete Task -------
    // Calls DELETE /api/deleteTask/:id with taskID
    $scope.deleteTask = (tID) => {
        $http.delete('/api/deleteTask/' + tID).then((response) => {
            $scope.msg = response.data.message
            $scope.readTask()
        })
    }

    // ------- Function: Edit (Load task into form) -------
    // Copies selected task data into form fields for editing
    $scope.edit = (item) => {
        $scope.newTask = item       // Pre-fill form with selected task
        $scope.editStat = true      // Switch to Edit mode
    }

    // ------- Function: Update Task -------
    // Calls PUT /api/updateTask/:id with updated form data
    // Status is updated in order: Started → In Progress → Completed
    $scope.updateTask = (item) => {
        $http.put('/api/updateTask/' + item.taskID, $scope.newTask).then((response) => {
            $scope.msg = response.data.message
            $scope.editStat = false     // Switch back to Add mode
            $scope.newTask = {}         // Clear form
            $scope.readTask()           // Refresh list
        })
    }

    // ------- Pagination: Next Page -------
    $scope.nextPage = () => {
        $scope.currentPage++
    }

    // ------- Pagination: Previous Page -------
    $scope.prevPage = () => {
        $scope.currentPage--
    }

    // ------- Pagination: Check if Last Page -------
    $scope.isLastPage = () => {
        if(!$scope.task) return true
        return ($scope.currentPage + 1) * $scope.pageSize >= $scope.task.length
    }

})