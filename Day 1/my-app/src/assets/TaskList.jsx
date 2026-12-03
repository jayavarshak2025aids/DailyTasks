function TaskList(){
    const tasks = [
        {
            id:1,
            name:"Title1",
            message:"This is a message for task 1",
            age:20,
        },
        {
            id:2,
            name:"Title2",
            message:"title2 is showing here",
            age:25,
        },
        {
            id:3,
            name:"Title3",
            message:"title3 is showing here",
            age:30,
        }
        {
            id:4,
            name:"Title4",
            message:"title4 is showing here",
            age:35,
        }
    ]
    return(
        <>
        <h1>Task List:</h1>
        {tasks.map((task)=>{
            <TaskCard
                key={task.id}
                name={task.name}
                message={task.message}
                age={task.age}
            />
        }
        </>
    )
}