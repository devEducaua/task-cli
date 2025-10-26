const configFilePath = "tasks.json"

type Task = { 
    id: number, 
    description: string, 
    status: "todo" | "in-progress" | "done",
    createdAt: Date, 
    updatedAt: Date 
};

const makeConfigIfNotExists = async () => {
    const file = Bun.file(configFilePath);

    const exists = await file.exists();

    const defaultFile = {
        tasks: []
    }

    if (!exists) {
        console.log("[tasks]: making config file");
        Bun.write(configFilePath, JSON.stringify(defaultFile));
    }
}

const saveToConfig = async (json: any) => {
    Bun.write(configFilePath, JSON.stringify(json));
}

const addTask = async (description: string | undefined) => {
    if (!description) {
        console.log("[tasks]: pass the description");
        return;
    }

    const file = Bun.file(configFilePath);
    const json = await file.json();

    const lastId = json.tasks.length === 0 ? 0 : json.tasks[json.tasks.length -1].id;

    const taskObj: Task = {
        id: lastId + 1,
        description: description,
        status: "todo",
        createdAt: new Date(),
        updatedAt: new Date()
    }

    json.tasks.push(taskObj);

    saveToConfig(json);

    console.log("task added");
}

const listTasks = async () => {
    const file = Bun.file(configFilePath);
    const json = await file.json();

    const arr = json.tasks;

    if (arr.length === 0) return;

    for (const task of arr) {
        console.log(`${task.id}. [${task.status}] ${task.description}`);
    }
}

const listTasksByFilter = async (filter: string | undefined) => {
    if (!filter) return;

    const file = Bun.file(configFilePath);
    const json = await file.json();

    const arr = json.tasks;

    if (arr.length === 0) return;

    for (const task of arr) {
        if (task.status == filter) {
            console.log(`${task.id}. ${task.description}`);
        }
    }
}

const updateTask = async (id: number | undefined, newDescription: string | undefined) => {
    const file = Bun.file(configFilePath);
    const json = await file.json();

    if (!id || !newDescription) {
        console.log("[tasks]: pass the Id and the new Description");
        return;
    }

    for (const task of json.tasks) {
        if (task.id == id) {
            task.description = newDescription;

            saveToConfig(json);
            console.log(`${task.id}. [${task.status}] ${task.description}`);
            return;
        }
    }

    console.log("[tasks]: task not found");
}

const deleteTask = async (id: number | undefined) => {
    const file = Bun.file(configFilePath);
    const json = await file.json();

    if (!id) {
        console.log("[tasks]: pass the Id");
        return;
    }

    json.tasks.splice(id-1, id);
    
    saveToConfig(json);
    console.log(`[tasks]: task deleted`);
}

const markTask = async (markAs: string | undefined, id: number | undefined) => {
    const file = Bun.file(configFilePath);
    const json = await file.json();

    for (const task of json.tasks) {
        if (task.id == id) {
            task.status = markAs;

            saveToConfig(json);
            console.log(`[tasks]: task ${id} marked as: ${markAs}`);
            return;
        }
    }
    console.log("[tasks]: task not found");
}

makeConfigIfNotExists();

const argv = Bun.argv.slice(2);

switch (argv[0]) {

    case "add":
        addTask(argv[1]);
        break;

    case "list":

        const listFilter = argv[1];

        if (!listFilter) {
            listTasks();
            break;
        }

        listTasksByFilter(listFilter);

        break;

    case "update":
        const updateId = argv[1];
        const description = argv[2];

        updateTask(Number(updateId), description);
        break;

    case "delete":
        const deleteId = Number(argv[1]);
        deleteTask(deleteId);
        break;

    case "mark-in-progress":
        const progressId = Number(argv[1]);
        markTask("in-progress", progressId);
        break;

    case "mark-done":
        const doneId = Number(argv[1]);
        markTask("done", doneId);
        break;
    
    default:
        const help = `
OPTIONS
    add [description]              add a task
    list [done|in-progress|todo]   list tasks
    update [id] [description]      update task description
    delete [id]                    delete task
    mark-done [id]                 mark task as done
    mark-in-progress [id]          mark task as in-progress
`

        console.log(help);
}
