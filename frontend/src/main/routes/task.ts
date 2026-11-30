import axios from 'axios';
import { Application, NextFunction } from 'express';

export default function (app: Application): void {

    // Get All tasks for a case and return the data
    // Case Id is hard coded here but would normally be accurate
    // On the server check the user has the rights/permissions to view these tasks
    // Both for this case and any sub categories (can't see completed tasks etc.)
    app.get('/tasks/list', async (req, res, next: NextFunction) => {
        try {
            const response = await axios.get('http://localhost:4000/get-task-list', {
                params: {
                caseId: 1
                }
            });

            res.render('cases/_taskList', { taskData: response.data });
        } catch (error) {
            next(error);
        }
    });

    // Enable editing - when clicking the button rights/permission to edit should be checked on the server
    app.post('/task/:id/editStatus/:isEditingStatus', async (req, res, next: NextFunction) => {
        try {
            const id = req.params.id;
            const wasEditing = req.params.isEditingStatus === 'true';

            const response = await axios.get('http://localhost:4000/get-task-by-id', {
                params: {
                caseId: 1,
                taskId: id          
                }
            });

            console.log(response.data);
            
            res.render('task', {
                taskData: response.data,
                isEditingStatus: !wasEditing
            });
        } catch (error) {
            next(error);
        }
    });

    // Save a new task record.  Perform some validation on the client for speed
    // Further validation should be performed on the server for anything sensitve (such as prices etc.) 
    // Plus check on the server user has rights/permission to create new tasks.
    app.post('/task/save', async (req, res, next: NextFunction) => {
        try {
            const strTaskTitle = String(req.body.txtTitle ?? '').trim();
            const strTaskDescription = String(req.body.txtTaskDescription ?? '').trim();
            const strStatusCode = String(req.body.selectStatus ?? '');
            const strDueDateDay = String(req.body['dateDueDate-day'] ?? '');
            const strDueDateMonth = String(req.body['dateDueDate-month'] ?? '');
            const strDueDateYear = String(req.body['dateDueDate-year'] ?? '');
            const strDueDateHour = String(req.body['dateDueDate-hour'] ?? '');
            const strDueDateMinute = String(req.body['dateDueDate-minute'] ?? '');
            

            const objErrors = {
                title: '',
                description: '',
                status: '',
                dueDate: '',
                dueTime: '',
                errorsFound: false
            };

            const objTask = {
                id: 0,
                caseId: 1,
                title: strTaskTitle,
                description: strTaskDescription,
                statusCode: strStatusCode,
                status: '',
                dueDate: '',
                dueDateDay: strDueDateDay,
                dueDateMonth: strDueDateMonth,
                dueDateYear: strDueDateYear,
                dueDateHour: strDueDateHour,
                dueDateMinute: strDueDateMinute
            };

            if (!strTaskTitle) {
                objErrors.errorsFound = true;
                objErrors.title = 'Enter a title for this task';
            }

            // if (!strTaskDescription) {
            //     objErrors.errorsFound = true;
            //     objErrors.description = 'Enter a description for this task';
            // }

            if (!['0001', '0002', '0003', '0004'].includes(strStatusCode)) {
                objErrors.errorsFound = true;
                objErrors.status = 'Select a status for this task';
            }

            if (!strDueDateDay || !strDueDateMonth || !strDueDateYear) {
                objErrors.errorsFound = true;
                objErrors.dueDate = 'Enter a due date completing the day, month and year fields';
            } else {
                const day = parseInt(strDueDateDay, 10);
                const month = parseInt(strDueDateMonth, 10) - 1;
                const year = parseInt(strDueDateYear, 10);
                const dueDate = new Date(year, month, day);
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                if (!strDueDateDay.match(/^\d{1,2}$/)
                    || !strDueDateMonth.match(/^\d{1,2}$/)
                    || !strDueDateYear.match(/^\d{4}$/)
                    || dueDate.getFullYear() !== year
                    || dueDate.getMonth() !== month
                    || dueDate.getDate() !== day) {
                    objErrors.errorsFound = true;
                    objErrors.dueDate = 'Enter a valid calendar date';
                } else if (dueDate < today) {
                    objErrors.errorsFound = true;
                    objErrors.dueDate = 'The due date must be in the future';
                } else {
                    objTask.dueDate = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                }
            }
            if (!strDueDateHour || !strDueDateMinute) {
                objErrors.errorsFound = true;
                objErrors.dueTime = 'Enter a due time completing the hour and minute fields';
            } else {
                const hour = parseInt(strDueDateHour, 10);
                const minute = parseInt(strDueDateMinute, 10);

                if (!strDueDateHour.match(/^\d{1,2}$/)
                    || !strDueDateMinute.match(/^\d{1,2}$/)
                    || hour < 0 || hour > 23
                    || minute < 0 || minute > 59) {
                    objErrors.errorsFound = true;
                    objErrors.dueTime = 'Enter a valid time in 24-hour format';
                } else {
                    objTask.dueDateHour = strDueDateHour;
                    objTask.dueDateMinute = strDueDateMinute;
                }
            }

            if (objErrors.dueDate === '' && objErrors.dueTime === '') {
                // No errors with date parts so combine them into a single dueDate string for validation
                const hour = parseInt(strDueDateHour, 10);
                const minute = parseInt(strDueDateMinute, 10);
                objTask.dueDate += `T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00`;

                if (objTask.dueDate && new Date(objTask.dueDate) < new Date()) {
                    objErrors.errorsFound = true;
                    objErrors.dueDate = 'The due date and time must be in the future';
                    objErrors.dueTime = 'The due date and time must be in the future';
                }
            }

            if (objErrors.errorsFound) {
                res.render('task', {
                    taskData: objTask,
                    isEditingStatus: true,
                    isCreateNew: true,
                    validationErrors: objErrors
                });
                return;
            }

            // If no validation errors, send the task data to the backend to save
            const response = await axios.post('http://localhost:4000/save-task', {
                    id: objTask.id,
                    caseId: objTask.caseId,
                    title: objTask.title,
                    description: objTask.description,
                    statusCode: objTask.statusCode,
                    dueDate: objTask.dueDate
                }                  
            );

            const objNewTask = response.data;
            res.redirect(`/task/${objNewTask.id}/open`);

        } catch (error) {
            console.error('Error making request:', error);
            next(error);
        }
    });

    // Update an existing record by id.
    // Should ideally handle concurrent users editing the same record and notify the user if changes not saved
    // If saving multiple records (audit history in this case) a transaction should be used if possible
    // Also check the user has permission to alter this record on the server in case the id parameter has been altered  
    app.post('/task/save/:id', async (req, res, next: NextFunction) => {
        try {
            const id = req.params.id;
            const strNewStatusCode = req.body.selectStatus;

            const objTask = await axios.get('http://localhost:4000/get-task-by-id', {
                params: {
                caseId: 1,
                taskId: id          
                }
            });

            if(objTask.data.statusCode === strNewStatusCode || strNewStatusCode === '') {

                const objErrors = {
                    title: '',
                    description: '',
                    status: 'Enter a status for this task',
                    dueDate: '',
                    errorsFound: false
                };

                res.render('task', {
                    taskData: objTask.data,
                    isEditingStatus: true,
                    isCreateNew: false,
                    validationErrors: objErrors
                });     
                return;           
            }

            const targetUrl = `http://localhost:4000/patch-task/${id}/${strNewStatusCode}`;

            const response = await axios.patch(targetUrl);

            console.log(response.data);

            res.render('task', {
                taskData: response.data,
                isEditingStatus: false
            });

        } catch (error) {
            next(error);
        }
    });

    // Delete the task by id
    // On the server right/permission should be checked to make sure this record can be deleted
    // Do not accept the pass id on good faith.  Valid this user can delete this task.
    app.post('/task/:id/delete', async (req, res, next: NextFunction) => {
        try {
            const id = req.params.id;

            // axios throws error on 
            await axios.delete(`http://localhost:4000/delete-task/${id}`);

            res.redirect('/?deletedTaskId=' + id);
        } catch (error) {
            next(error);
        }        
    });
}
