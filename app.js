/* DEV.BLUEPRINT — workspace modes, coding academy, and Full Dev tools. */
(function(){
"use strict";
const COURSES={
html:{name:"HTML & CSS",subtitle:"Build polished, responsive websites from the ground up.",level:"BEGINNER",mark:"</>",lessons:[
["How a web page is built","01 / STRUCTURE","10 MIN","Understand the role of HTML and the shape of a document.","HTML describes the structure and meaning of a page. It tells the browser which parts are headings, paragraphs, links and sections. CSS is separate: it controls presentation. A browser reads the HTML tree and applies styles to matching elements.","<!doctype html>\n<html lang=\"en\">\n  <head><title>My first page</title></head>\n  <body><h1>Hello, world!</h1><p>I am learning HTML.</p></body>\n</html>","Create a page with a title, one main heading and a paragraph.","Which language describes the structure and meaning of a web page?",["CSS","HTML","JavaScript"],1,"HTML provides document structure. CSS styles it, and JavaScript adds behavior."],
["Semantic elements","02 / PAGE MEANING","10 MIN","Choose elements for what their content means.","Semantic elements communicate the role of content. A page commonly has a header, navigation, main content and footer. Use a button for an action and an anchor for navigation. Meaningful markup is easier to understand, navigate and maintain.","<header><h1>Studio Notes</h1></header>\n<nav aria-label=\"Main\"><a href=\"/work\">Work</a></nav>\n<main><article><h2>Latest project</h2></article></main>","Sketch a portfolio using header, nav, main, article and footer.","Which element identifies the primary content of a page?",["<main>","<span>","<br>"],0,"The main element identifies the central content of the document."],
["CSS selectors & box model","03 / STYLING","12 MIN","Target elements and understand the space each element occupies.","A CSS rule has a selector and declarations. Selectors target elements, classes or IDs. Every element is laid out as a box: content, padding, border and margin. Border-box sizing makes declared widths include padding and border.","* { box-sizing: border-box; }\n.card { width:320px; padding:20px; border:1px solid #9acfff; margin:16px; border-radius:14px; }","Create a card class with padding, border, rounded corners and a heading style.","With box-sizing: border-box, what does the declared width include?",["Content only","Content, padding and border","Margin only"],1,"Border-box includes content, padding and border. Margin remains outside."],
["Flexbox for alignment","04 / LAYOUT","12 MIN","Lay out rows and columns without manual positioning.","Flexbox is useful for one-dimensional layouts: navigation, toolbars and stacked content. Set display:flex on the parent. Use justify-content for the main axis and align-items for the cross axis. The axis changes when flex-direction changes.",".toolbar { display:flex; align-items:center; justify-content:space-between; gap:12px; }","Build a toolbar with a title on the left and two buttons grouped on the right.","Which property aligns flex items along the cross axis?",["align-items","font-size","border-radius"],0,"align-items controls the cross axis. justify-content controls distribution on the main axis."],
["CSS Grid & responsive layouts","05 / RESPONSIVE","13 MIN","Create layouts that adapt to wide and narrow screens.","CSS Grid is useful for two-dimensional layouts. auto-fit and minmax can make a grid adapt to available space. Media queries let you change layout at a chosen viewport width. Test narrow screens instead of designing only for desktop.",".cards { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:16px; }\n@media(max-width:600px) { .page { padding:16px; } }","Create a card grid that becomes one column on a narrow screen.","What does minmax(220px, 1fr) define?",["A URL route","A minimum and flexible grid track size","A JavaScript variable"],1,"minmax sets lower and upper track sizes. The track is at least 220px and can expand."],
["Build a responsive profile card","06 / MINI PROJECT","15 MIN","Combine structure, semantic HTML, spacing and responsive layout.","A strong interface is built from small decisions: meaningful markup, predictable sizing, readable type and consistent spacing. Start with semantic structure, add a small set of CSS tokens and test at multiple widths. Avoid decoration before the content hierarchy is clear.","<article class=\"profile\"><img src=\"avatar.jpg\" alt=\"Profile portrait\"><div><h2>Alex Morgan</h2><p>Frontend developer</p></div></article>\n<style>.profile{display:flex;gap:16px;padding:18px}.profile img{width:64px;height:64px;border-radius:50%}</style>","Build a profile card with image, name, role and link. Make it work on a narrow screen.","What should you test before calling a layout responsive?",["Only desktop appearance","Behavior at different viewport widths","Only the page title"],1,"Responsive layouts must adapt to changing available space."]
]},
javascript:{name:"JavaScript",subtitle:"Make interfaces interactive and work with real data.",level:"BEGINNER",mark:"JS",lessons:[
["Values, variables & constants","01 / THE LANGUAGE","10 MIN","Store values and choose between let and const.","A variable gives a value a name. Use const when the binding will not be reassigned; use let when it will. JavaScript is dynamically typed, so names and consistent value types help keep code understandable.","const projectName = \"Dev Blueprint\";\nlet completedLessons = 0;\ncompletedLessons += 1;\nconsole.log(projectName, completedLessons);","Create a const for a project name and a let counter. Increase the counter by one.","When should you normally use const?",["When you plan to reassign it","When the binding should not be reassigned","Only for numbers"],1,"const prevents reassignment of the binding. It does not deeply freeze object contents."],
["Types & conditions","02 / DECISIONS","11 MIN","Branch your program based on a condition.","Common values include strings, numbers, booleans, null and undefined. Comparisons produce booleans. Use strict equality (===) to avoid loose type coercion. An if/else statement chooses which block runs.","const score = 82;\nif (score >= 80) { console.log(\"Level passed\"); } else { console.log(\"Keep practicing\"); }","Write a condition that prints a different message for completed and pending tasks.","What does strict equality (===) do?",["Compares after loose type conversion","Compares without loose type coercion","Only compares objects"],1,"=== checks equality without the type coercion that == may perform."],
["Functions & reusable logic","03 / FUNCTIONS","12 MIN","Package logic into functions with inputs and return values.","A function is reusable logic. Parameters receive input, and return sends a result back to the caller. A function should usually have one clear responsibility. Arrow functions provide concise syntax for callbacks and small functions.","function addTax(price, rate) { return price * (1 + rate); }\nconst total = addTax(100, 0.1);\nconsole.log(total);","Write a function that receives a username and returns a welcome message.","What does return do inside a function?",["Stops the browser","Sends a value back to the caller","Creates a global variable"],1,"return ends the function and provides a value to the code that called it."],
["Arrays & objects","04 / DATA","13 MIN","Represent collections and structured records.","An array stores an ordered list. An object stores named properties. These structures are common in interfaces and API responses. map transforms items into a new array; filter keeps only items that match a condition.","const tasks = [{title:\"Fix layout\",done:true},{title:\"Ship feature\",done:false}];\nconst openTasks = tasks.filter(task => !task.done);","Create three task objects and derive a list containing only unfinished tasks.","Which array method keeps only items that pass a condition?",["filter()","map()","join()"],0,"filter returns a new array containing items for which the callback returns true."],
["DOM & browser events","05 / INTERACTION","14 MIN","Connect JavaScript to elements and user actions.","The DOM is the browser's object representation of the document. Select elements with querySelector and respond to actions with addEventListener. Use textContent for plain text. Avoid injecting untrusted strings as HTML because that can create cross-site scripting vulnerabilities.","const button = document.querySelector(\"#save\");\nconst status = document.querySelector(\"#status\");\nbutton.addEventListener(\"click\", () => { status.textContent = \"Saved\"; });","Add a button and status element. Update the status when the button is clicked.","Which method registers a click handler?",["addEventListener()","querySelectorAll()","JSON.stringify()"],0,"addEventListener attaches a handler for click, input, submit and other events."],
["Async code & API requests","06 / NETWORK DATA","15 MIN","Request data without blocking the rest of the interface.","Network requests take time, so JavaScript uses promises and async/await. fetch() returns a promise. Await the response, check response.ok because HTTP errors do not automatically reject fetch, then parse the body. Handle failures so the interface can show a useful message.","async function loadRepository() {\n  try {\n    const response = await fetch(\"https://api.github.com/repos/octocat/Hello-World\");\n    if (!response.ok) throw new Error(\"Request failed\");\n    const repository = await response.json();\n    console.log(repository.full_name);\n  } catch (error) { console.error(error.message); }\n}","Use fetch to request a public JSON endpoint. Check response.ok and handle failures.","Does fetch reject its promise for an HTTP 404 by default?",["Yes, every non-2xx rejects","No, check response.ok yourself","Only when JSON is returned"],1,"fetch usually resolves for HTTP errors such as 404. Check response.ok or response.status."]
]},
python:{name:"Python",subtitle:"Learn clear, readable code for automation and problem solving.",level:"BEGINNER",mark:"Py",lessons:[
["Your first Python program","01 / FIRST STEPS","10 MIN","Run a program and display information.","Python is a general-purpose language known for readable syntax. A Python file runs statements from top to bottom unless control flow changes that order. print() writes a value to output, which is useful for learning and debugging.","print(\"Hello, world!\")\nproject_name = \"Dev Blueprint\"\nprint(project_name)","Print your name, a project title and one sentence about what you want to build.","Which built-in function displays a value in the console?",["show()","print()","writeLine()"],1,"print() writes values to the standard output stream."],
["Variables & basic types","02 / DATA","11 MIN","Store text, numbers and true/false values.","Strings hold text, integers whole numbers, floats decimal numbers and booleans represent True or False. Use type() to inspect a value. Choose names that explain what a value represents.","username = \"alex\"\nlesson_count = 6\nprogress = 0.25\nis_active = True\nprint(type(username))","Create one string, integer, float and boolean. Print each one.","Which value represents a true/false state in Python?",["\"True\"","True","1.0"],1,"True is a boolean. \"True\" is a string containing letters."],
["Conditions & comparisons","03 / DECISIONS","11 MIN","Run different code based on a comparison.","Python uses if, elif and else to branch. Indentation defines which statements belong to a block. Comparisons such as >= and == produce booleans. Indentation is part of Python syntax.","score = 78\nif score >= 80:\n    print(\"Passed\")\nelif score >= 60:\n    print(\"Keep going\")\nelse:\n    print(\"Retry\")","Create a score check with three outcomes: excellent, passed and retry.","What defines a block of code in Python?",["Curly braces","Indentation","A semicolon"],1,"Python uses indentation to group statements into blocks."],
["Loops & repetition","04 / LOOPS","12 MIN","Repeat a task without duplicating statements.","A for loop iterates over items in a sequence. range() generates numbers for a chosen number of repetitions. A while loop continues while its condition is true, so make sure that condition can eventually become false.","tasks = [\"Plan\", \"Build\", \"Test\"]\nfor task in tasks:\n    print(\"Next:\", task)\nfor number in range(3):\n    print(number)","Loop over three project names and print each one.","What does range(3) produce?",["0, 1, 2","1, 2, 3","Only 3"],0,"range(3) starts at zero and stops before three: 0, 1 and 2."],
["Functions & return values","05 / REUSABLE CODE","13 MIN","Give a block of code a name and reusable inputs.","Define a function with def. Parameters receive arguments from the caller. return sends a result back. Keep functions focused; small units are easier to test, reuse and change.","def make_greeting(name):\n    return f\"Welcome, {name}!\"\n\nmessage = make_greeting(\"Alex\")\nprint(message)","Write a function that calculates a total after a percentage discount.","Which keyword starts a Python function definition?",["function","def","fn"],1,"Python uses def followed by the function name and parameter list."],
["Lists, dictionaries & mini project","06 / MINI PROJECT","15 MIN","Store records and work with their fields.","A list is an ordered collection. A dictionary maps keys to values. Together they represent records such as tasks, users and settings. Use a comprehension to process records and select the items you need.","tasks = [{\"title\":\"Design screen\",\"done\":True},{\"title\":\"Write tests\",\"done\":False}]\nopen_tasks = [task for task in tasks if not task[\"done\"]]\nprint(open_tasks)","Create a task list with dictionaries. Print only tasks whose done field is False.","How do you read the title from the first dictionary in tasks?",["tasks[0][\"title\"]","tasks.title[0]","tasks(\"title\")"],0,"Index the list first, then access the dictionary value by its key."]
]},
swift:{name:"Swift & SwiftUI",subtitle:"Learn the foundations of building native Apple apps.",level:"BEGINNER",mark:"Swift",lessons:[
["Constants, variables & types","01 / SWIFT BASICS","12 MIN","Store values using Swift's type-aware syntax.","Swift is a compiled language used for apps across Apple's platforms. Use let for a value that will not be reassigned and var for a value that can change. Swift infers types when a value makes them clear, but you can also declare them explicitly.","let appName = \"SideStick\"\nvar installCount = 0\ninstallCount += 1\nlet version: String = \"1.0\"","Create a constant app name and variable counter, then increase the counter.","Which keyword creates a value that cannot be reassigned?",["var","let","func"],1,"let creates a constant binding. Use var only when the value needs to change."],
["Optionals & safe values","02 / SAFETY","12 MIN","Represent values that may be missing without unsafe assumptions.","An optional type represents either a value or nil. Swift makes you handle the possibility that a value is missing. Use if let to safely unwrap an optional when a value exists. Avoid force-unwrapping unless you can prove the value is present.","let displayName: String? = \"Alex\"\nif let name = displayName {\n    print(\"Hello, \\(name)\")\n}","Create an optional username and use if let to show a message or fallback.","What does String? mean in Swift?",["A string that is always empty","A string value or nil","A string containing a question mark"],1,"The question mark marks an optional. It can contain a String or nil."],
["Functions & structures","03 / ORGANIZATION","13 MIN","Organize app data and behavior into reusable units.","Functions group behavior under a name. Structures define value types with properties and methods. SwiftUI views are commonly structs that conform to View. Small data structs make it easier to pass values around your app.","struct Project {\n    let name: String\n    var isPinned: Bool\n}\nfunc projectLabel(_ project: Project) -> String { return project.name }","Define a task struct with a title and completion state, then return its title from a function.","Which keyword defines a Swift structure?",["class","struct","object"],1,"struct defines a value type. SwiftUI view definitions commonly use structs."],
["Your first SwiftUI view","04 / BUILDING UI","14 MIN","Compose a UI using a declarative view hierarchy.","SwiftUI describes what the interface should look like for the current state. A body property returns a hierarchy of views. VStack stacks children vertically, HStack horizontally and Text displays a string. Modifiers configure a view.","import SwiftUI\nstruct WelcomeView: View {\n    var body: some View {\n        VStack(spacing: 12) {\n            Text(\"Welcome back\").font(.title)\n            Text(\"Your next project starts here.\")\n        }.padding()\n    }\n}","Build a view with a title, supporting text and a button inside a VStack.","Which SwiftUI container stacks views vertically?",["HStack","ZStack","VStack"],2,"VStack arranges child views vertically. HStack arranges them horizontally."],
["State & interaction","05 / STATE","14 MIN","Make views respond to user interaction.","A view should update when its state changes. Use @State for simple value state owned by a view. When a state property changes, SwiftUI recomputes the relevant view body. Keep state as close as practical to the view that owns it.","struct CounterView: View {\n    @State private var count = 0\n    var body: some View {\n        VStack { Text(\"Count: \\(count)\"); Button(\"Add one\") { count += 1 } }\n    }\n}","Create a counter view. Show its number and add one when a button is tapped.","What happens when an @State value changes?",["SwiftUI updates the dependent view","The app closes","The value is saved to iCloud"],0,"SwiftUI observes @State and updates the view. Persistence requires separate storage."],
["Lists, navigation & app structure","06 / MINI PROJECT","15 MIN","Combine data, navigation and reusable views into a small app.","A List displays a collection of rows. NavigationStack manages a navigation hierarchy. A model type keeps data separate from the view that displays it. Together they form a practical starting point for a task list or project tracker.","struct ProjectListView: View {\n    let projects = [\"Dashboard\", \"Notes\", \"Settings\"]\n    var body: some View {\n        NavigationStack { List(projects, id: \\.self) { project in NavigationLink(project) { Text(project) } }.navigationTitle(\"Projects\") }\n    }\n}","Build a small project list with three rows and a detail destination for each row.","What does NavigationStack provide?",["Navigation between views","A project database","A background task scheduler"],0,"NavigationStack provides a navigation container for moving between destinations."]
]},
luau:{name:"Luau for Roblox",subtitle:"Learn scripting fundamentals and connect them to Roblox experiences.",level:"BEGINNER",mark:"Lu",lessons:[
["Variables & local scope","01 / LUAU BASICS","10 MIN","Store values and scope variables to the code that needs them.","Luau is the language used for scripting in Roblox. Use local for most variables so their scope is limited to the current block or function. This makes code easier to reason about and avoids accidental global variables.","local playerName = \"Alex\"\nlocal coins = 0\ncoins += 10\nprint(playerName, coins)","Create a local playerName and coins variable. Add ten coins and print the result.","Why should most Luau variables be local?",["It limits their scope and avoids accidental globals","It makes them visible everywhere","It automatically saves them"],0,"local keeps a variable in its intended scope and reduces accidental global state."],
["Conditions & loops","02 / CONTROL FLOW","12 MIN","Control which code runs and repeat work safely.","if, elseif and else let a script make decisions. Numeric for loops repeat a known number of times; while loops repeat while a condition remains true. Make sure a while loop can reach a stopping condition.","local coins = 25\nif coins >= 20 then print(\"Reward unlocked\") else print(\"Keep collecting\") end\nfor index = 1, 3 do print(index) end","Write a reward check and a loop that prints three checkpoint names.","Which keyword closes an if block in Luau?",["end","done","close"],0,"Luau uses end to close if blocks, function blocks and loops."],
["Functions & tables","03 / REUSABLE CODE","13 MIN","Create reusable logic and structured collections.","Functions package behavior so it can be called from different parts of a script. Tables are Luau's main collection structure: they can behave like arrays or dictionaries. Use a clear key when you need to look up a named property.","local function awardCoins(current, amount)\n    return current + amount\nend\nlocal playerData = { name = \"Alex\", coins = 25 }\nplayerData.coins = awardCoins(playerData.coins, 5)","Make a table for player data and a function that returns an updated score.","What is the main general-purpose collection type in Luau?",["Table","Tuple","Class"],0,"Tables are Luau's general collection type and can store indexed or keyed values."],
["Roblox instances & properties","04 / THE GAME WORLD","13 MIN","Find and change objects in the Roblox data model.","Roblox experiences are made from Instances arranged in a hierarchy. Scripts can find objects through workspace or methods such as WaitForChild. Properties describe an instance, such as a Part's Color, Size and Anchored state.","local part = workspace:WaitForChild(\"DemoPart\")\npart.Anchored = true\npart.Size = Vector3.new(4, 1, 4)\npart.Color = Color3.fromRGB(80, 170, 255)","Find a Part named DemoPart and change one of its visual properties.","What does WaitForChild do?",["Waits for a named child to exist","Deletes a child","Creates a new server"],0,"WaitForChild yields until the named child is available, then returns it."],
["Events & connections","05 / REACTIVE SCRIPTS","13 MIN","Respond to events instead of constantly polling.","Events let a script react when something happens. Connect a function to an event with Connect. A part's Touched event fires when another part touches it. Keep handlers focused and validate what triggered them.","local part = workspace:WaitForChild(\"DemoPart\")\npart.Touched:Connect(function(otherPart)\n    print(\"Touched by:\", otherPart.Name)\nend)","Connect a handler to an event and print a detail about the object that triggered it.","What does :Connect() do on an event?",["Registers a function to run when it fires","Creates an Instance","Stops the game"],0,"Connect subscribes a callback function to an event."],
["Client, server & RemoteEvents","06 / MULTIPLAYER BASICS","14 MIN","Understand where code runs and why the server must validate important actions.","Roblox uses a client-server model. LocalScripts run on the client for player-specific UI and input. Server Scripts run on the server for shared game state. RemoteEvents let them communicate, but the server must validate requests. Never trust a client to decide rewards, currency or permissions.","local event = game.ReplicatedStorage:WaitForChild(\"RequestAction\")\nevent.OnServerEvent:Connect(function(player, request)\n    if request == \"OpenMenu\" then print(player.Name, \"opened a menu\") end\nend)","Describe one UI action that belongs on the client and one important game-state change that must be validated on the server.","Where should important currency changes be validated?",["Only in a LocalScript","On the server","Inside a TextLabel"],1,"The server is authoritative for shared game state. Client requests must be checked server-side."]
]}
};
const COURSE_STORAGE="devblueprint_academy_v1";
function esc(value){return String(value==null?"":value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
function readAcademy(){try{return JSON.parse(localStorage.getItem(COURSE_STORAGE)||"{}");}catch(e){return {};}}
let academyState=Object.assign({activeTrack:"",completed:{},xp:0,streak:0,lastStudyDay:""},readAcademy());
if(!academyState.completed||typeof academyState.completed!=="object")academyState.completed={};
let lessonIndex=0,answerIndex=null,quizPassed=false;
const academyMount=document.getElementById("academyMount");
function completedLessons(id){return Array.isArray(academyState.completed[id])?academyState.completed[id]:[];}
function totalCompleted(){return Object.values(academyState.completed).reduce((sum,items)=>sum+(Array.isArray(items)?items.length:0),0);}
function updateLearningStats(){
 const xp=Number(academyState.xp)||0;
 const xpEl=document.getElementById("academyXP"),sidebarXP=document.getElementById("sidebarXP");
 if(xpEl)xpEl.textContent=xp.toLocaleString();if(sidebarXP)sidebarXP.textContent=xp.toLocaleString()+" XP";
 const bar=document.getElementById("sidebarXPBar");if(bar)bar.style.width=(xp%100)+"%";
 const label=document.getElementById("sidebarLessons");if(label)label.textContent=totalCompleted()+" lessons complete";
 const lessons=document.getElementById("academyCompleted");if(lessons)lessons.textContent=totalCompleted();
 const streak=document.getElementById("academyStreak");if(streak)streak.textContent=academyState.streak||0;
}
function saveAcademy(){try{localStorage.setItem(COURSE_STORAGE,JSON.stringify(academyState));}catch(e){}updateLearningStats();}
function renderCoursePicker(){
 academyMount.innerHTML='<div class="academy-section-head"><div><h2>What do you want to learn?</h2><p>Choose a path. You can switch tracks whenever you like.</p></div><span class="course-level">YOUR FIRST PATH</span></div><div class="course-grid">'+Object.keys(COURSES).map(function(id){
  const c=COURSES[id],done=completedLessons(id).length,p=Math.round(done/c.lessons.length*100);
  return '<button class="course-card" type="button" data-course="'+id+'"><div class="course-card-top"><div class="course-mark">'+esc(c.mark)+'</div><span class="course-level">'+c.level+'</span></div><h3>'+esc(c.name)+'</h3><p>'+esc(c.subtitle)+'</p><div class="course-card-bottom"><span class="course-progress-copy"><strong>'+done+'/'+c.lessons.length+'</strong> lessons</span><span class="course-mini-track"><span style="width:'+p+'%"></span></span><span class="course-open">'+(done?"CONTINUE ↗":"START PATH ↗")+'</span></div></button>';
 }).join("")+'</div><div class="academy-welcome-note">Every lesson includes a clear explanation, a code example, a small task and a quiz. Your progress is saved in this browser.</div>';
}
function renderCourse(){
 const id=academyState.activeTrack,course=COURSES[id];if(!course){academyState.activeTrack="";saveAcademy();renderCoursePicker();return;}
 const done=completedLessons(id),unlocked=Math.min(course.lessons.length-1,done.length);lessonIndex=Math.min(lessonIndex,unlocked);
 const l=course.lessons[lessonIndex],pct=Math.round(done.length/course.lessons.length*100);answerIndex=null;quizPassed=false;
 const nav=course.lessons.map(function(item,index){
  const complete=done.includes(index),locked=index>unlocked;
  return '<button type="button" class="lesson-map-item '+(index===lessonIndex?"active ":"")+(complete?"done":"")+'" data-lesson="'+index+'"'+(locked?" disabled":"")+'><span class="lesson-map-num">'+(complete?"✓":String(index+1).padStart(2,"0"))+'</span><span class="lesson-map-copy"><strong>'+esc(item[0])+'</strong><small>'+esc(item[2])+(locked?" · LOCKED":"")+'</small></span></button>';
 }).join("");
 academyMount.innerHTML='<div class="academy-section-head"><div><h2>'+esc(course.name)+'</h2><p>'+esc(course.subtitle)+'</p></div><button class="course-back" type="button" data-academy-action="paths">← ALL LEARNING PATHS</button></div><div class="course-layout"><aside class="course-sidebar"><div class="course-sidebar-top"><h3>COURSE MAP</h3><span class="course-level">'+done.length+' / '+course.lessons.length+'</span></div><div class="course-progress-large"><span style="width:'+pct+'%"></span></div><div class="course-progress-label">'+pct+'% COMPLETE</div><div class="lesson-map">'+nav+'</div></aside><article class="lesson-panel"><div class="lesson-topline"><span>'+esc(l[1])+'</span><span class="lesson-duration">'+esc(l[2])+'</span></div><h2>'+esc(l[0])+'</h2><div class="lesson-objective">'+esc(l[3])+'</div><div class="lesson-body"><p>'+esc(l[4])+'</p></div><div class="lesson-code-label">EXAMPLE // READ THE CODE</div><pre class="lesson-code"><code>'+esc(l[5])+'</code></pre><div class="lesson-task"><strong>YOUR TURN</strong><p>'+esc(l[6])+'</p></div><div class="quiz-panel"><div class="quiz-heading">✦ QUICK KNOWLEDGE CHECK</div><div class="quiz-question">'+esc(l[7])+'</div><div class="quiz-options">'+l[8].map(function(choice,index){return '<button type="button" class="quiz-option" data-answer="'+index+'"><span class="quiz-option-key">'+String.fromCharCode(65+index)+'</span><span>'+esc(choice)+'</span></button>';}).join("")+'</div><div class="quiz-feedback" id="quizFeedback">Choose an answer, then check it.</div><div class="academy-action-row"><span class="course-progress-label">CORRECT ANSWER = +25 XP</span><button type="button" class="academy-primary" id="checkAnswerBtn" disabled>CHECK ANSWER</button></div></div>'+(done.includes(lessonIndex)?'<div class="lesson-complete-banner">✓ You completed this lesson. Review it or continue to the next lesson.</div>':"")+(done.length===course.lessons.length?'<div class="lesson-complete-banner">COURSE COMPLETE · You finished the full beginner path.</div>':"")+'</article></div>';
 updateLearningStats();
}
function openCourse(id){if(!COURSES[id])return;academyState.activeTrack=id;lessonIndex=Math.min(completedLessons(id).length,COURSES[id].lessons.length-1);saveAcademy();renderCourse();}
function markStudyDay(){
 const now=new Date(),today=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
 if(academyState.lastStudyDay===today)return;
 const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
 const yesterdayKey=yesterday.getFullYear()+"-"+String(yesterday.getMonth()+1).padStart(2,"0")+"-"+String(yesterday.getDate()).padStart(2,"0");
 academyState.streak=academyState.lastStudyDay===yesterdayKey?(Number(academyState.streak)||0)+1:1;academyState.lastStudyDay=today;
}
function completeLesson(){
 if(!quizPassed)return;const id=academyState.activeTrack,done=completedLessons(id);
 if(!done.includes(lessonIndex)){academyState.completed[id]=done.concat([lessonIndex]);academyState.xp=(Number(academyState.xp)||0)+25;markStudyDay();}
 saveAcademy();if(lessonIndex<COURSES[id].lessons.length-1)lessonIndex++;renderCourse();
}
function nextLesson(){const c=COURSES[academyState.activeTrack];if(c&&lessonIndex<c.lessons.length-1&&completedLessons(academyState.activeTrack).includes(lessonIndex+1)){lessonIndex++;renderCourse();}}
function checkAnswer(){
 const l=COURSES[academyState.activeTrack].lessons[lessonIndex];if(answerIndex===null)return;
 const feedback=document.getElementById("quizFeedback"),button=document.getElementById("checkAnswerBtn");
 if(answerIndex===l[9]){
  quizPassed=true;feedback.textContent="Correct. "+l[10];feedback.style.color="#9af0ce";
  document.querySelectorAll(".quiz-option").forEach(function(option){if(Number(option.dataset.answer)===l[9])option.classList.add("correct");option.disabled=true;});
  const already=completedLessons(academyState.activeTrack).includes(lessonIndex);
  button.textContent=already?"NEXT LESSON →":"COMPLETE LESSON · +25 XP";button.disabled=false;
 }else{
  feedback.textContent="Not quite. Re-read the explanation and try another answer.";feedback.style.color="#ffd0d0";
  const wrong=document.querySelector('.quiz-option[data-answer="'+answerIndex+'"]');if(wrong)wrong.classList.add("wrong");
 }
}
function selectAnswer(index){
 if(quizPassed)return;answerIndex=index;
 document.querySelectorAll(".quiz-option").forEach(function(option){option.classList.toggle("selected",Number(option.dataset.answer)===index);option.classList.remove("wrong");});
 const button=document.getElementById("checkAnswerBtn");button.disabled=false;button.textContent="CHECK ANSWER";
 document.getElementById("quizFeedback").textContent="Answer selected. Check it when ready.";
}
academyMount.addEventListener("click",function(event){
 const course=event.target.closest("[data-course]");if(course){openCourse(course.dataset.course);return;}
 const lesson=event.target.closest("[data-lesson]");if(lesson&&!lesson.disabled){lessonIndex=Number(lesson.dataset.lesson);renderCourse();return;}
 const answer=event.target.closest("[data-answer]");if(answer){selectAnswer(Number(answer.dataset.answer));return;}
 if(event.target.closest('[data-academy-action="paths"]')){academyState.activeTrack="";saveAcademy();renderCoursePicker();return;}
 if(event.target.id==="checkAnswerBtn"){
  if(quizPassed){if(event.target.textContent.indexOf("COMPLETE")>=0)completeLesson();else nextLesson();}
  else checkAnswer();
 }
});
function showAcademy(){if(academyState.activeTrack)renderCourse();else renderCoursePicker();}
document.addEventListener("devblueprint:open-academy",showAcademy);
function updateHeroClock(){
 const clock=document.getElementById("heroClock"),date=document.getElementById("heroDate");
 if(clock)clock.textContent=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
 if(date)date.textContent=new Date().toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"}).toUpperCase();
}
updateHeroClock();setInterval(updateHeroClock,15000);updateLearningStats();renderCoursePicker();

/* Three workspace modes. Simple = essentials; Medium = existing project dashboard; Full = all panels. */
const modes={
 simple:{kicker:"YOUR WORKSPACE / SIMPLE",title:"A clear space to get things done.",description:"The essentials only: your setup, your tasks and the places you work."},
 medium:{kicker:"YOUR WORKSPACE / MEDIUM",title:"Your development command centre.",description:"Projects, builds and the activity that keeps your work moving."},
 full:{kicker:"YOUR WORKSPACE / FULL DEV",title:"Everything connected. One workspace.",description:"Project intelligence, specialist utilities and a complete developer workbench."}
};
const dashboard=document.getElementById("dashboardView"),academy=document.getElementById("academyView");
dashboard.querySelectorAll("article.card").forEach(function(card){
 const text=(card.innerText||"").toUpperCase();let level="medium";
 if(text.includes("WORKSTATION // PROFILE")||text.includes("CHRONO // UTC")||text.includes("SCRATCHPAD // TASKS")||text.includes("LAUNCHERS // QUICK"))level="simple";
 if(text.includes("DEVELOPER TOOLBOX")||text.includes("API LAB")||card.classList.contains("full-extra-card"))level="full";
 card.dataset.level=level;
});
const sectionIntro=dashboard.querySelector(".section-intro");if(sectionIntro)sectionIntro.dataset.level="medium";
function setMode(mode){
 if(!modes[mode])return;try{localStorage.setItem("devblueprint_mode",mode);}catch(e){}
 dashboard.hidden=false;academy.hidden=true;dashboard.dataset.mode=mode;
 dashboard.querySelectorAll("[data-level]").forEach(function(panel){
  const level=panel.dataset.level,visible=mode==="full"||(mode==="medium"&&level!=="full")||(mode==="simple"&&level==="simple");
  panel.classList.toggle("mode-hidden",!visible);
 });
 const extended=dashboard.querySelector(".extended-grid");if(extended)extended.classList.toggle("mode-hidden",mode==="simple");
 if(sectionIntro)sectionIntro.classList.toggle("mode-hidden",mode==="simple");
 document.getElementById("modeKicker").textContent=modes[mode].kicker;
 document.getElementById("modeTitle").textContent=modes[mode].title;
 document.getElementById("modeDescription").textContent=modes[mode].description;
 document.querySelectorAll(".mode-link").forEach(function(link){link.classList.toggle("active",link.dataset.mode===mode);});
 document.querySelector(".academy-link").classList.remove("active");
}
function openAcademy(){
 dashboard.hidden=true;academy.hidden=false;
 document.querySelectorAll(".mode-link").forEach(function(link){link.classList.remove("active");});
 document.querySelector(".academy-link").classList.add("active");
 document.dispatchEvent(new Event("devblueprint:open-academy"));
 window.scrollTo({top:0,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
}
document.querySelectorAll(".mode-link").forEach(function(link){link.addEventListener("click",function(){setMode(link.dataset.mode);window.scrollTo({top:0,behavior:"smooth"});});});
document.querySelectorAll('[data-open="academy"]').forEach(function(link){link.addEventListener("click",openAcademy);});
setMode(localStorage.getItem("devblueprint_mode")||"medium");

/* Full Dev utilities: Markdown, regex, snippet vault, HTML/CSS preview and contrast. */
function markdownEscape(value){return esc(value);}
function markdownRender(source){
 const tick=String.fromCharCode(96);let text=markdownEscape(source);
 text=text.replace(/^### (.+)$/gm,"<h3>$1</h3>").replace(/^## (.+)$/gm,"<h2>$1</h2>").replace(/^# (.+)$/gm,"<h1>$1</h1>").replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>");
 text=text.replace(new RegExp(tick+"([^"+tick+"]+)"+tick,"g"),"<code>$1</code>");
 return text.split(/\n{2,}/).map(function(part){
  if(/^<h[1-3]>/.test(part))return part;
  const lines=part.split("\n");if(lines.every(function(line){return /^- /.test(line);}))return "<ul>"+lines.map(function(line){return "<li>"+line.slice(2)+"</li>";}).join("")+"</ul>";
  return part.trim()?"<p>"+part.replace(/\n/g,"<br>")+"</p>":"";
 }).join("");
}
const mdInput=document.getElementById("markdownInput"),mdPreview=document.getElementById("markdownPreview");
if(mdInput&&mdPreview){const update=function(){mdPreview.innerHTML=markdownRender(mdInput.value);};mdInput.addEventListener("input",update);update();}
const regexPattern=document.getElementById("regexPattern"),regexFlags=document.getElementById("regexFlags"),regexSample=document.getElementById("regexSample"),regexResult=document.getElementById("regexResult");
function testRegex(){
 if(!regexPattern||!regexFlags||!regexSample||!regexResult)return;
 if(regexPattern.value.length>100||regexSample.value.length>4000){regexResult.textContent="Keep the pattern under 100 characters and sample under 4,000 characters.";return;}
 try{let flags=Array.from(new Set(regexFlags.value.replace(/[^dgimsuvy]/g,""))).join("");if(!flags.includes("g"))flags+="g";const regex=new RegExp(regexPattern.value,flags);const matches=Array.from(regexSample.value.matchAll(regex)).slice(0,30);regexResult.textContent=matches.length?matches.map(function(match,index){return(index+1)+". "+JSON.stringify(match[0])+" · index "+match.index;}).join("\n")+"\n\n"+matches.length+" match(es) shown.":"No matches found.";}catch(error){regexResult.textContent="REGEX ERROR: "+error.message;}
}
[regexPattern,regexFlags,regexSample].forEach(function(input){if(input)input.addEventListener("input",testRegex);});testRegex();
const snippetKey="devblueprint_snippets_v1";
function readSnippets(){try{const value=JSON.parse(localStorage.getItem(snippetKey)||"[]");return Array.isArray(value)?value:[];}catch(e){return[];}}
function renderSnippets(){
 const list=document.getElementById("snippetList");if(!list)return;const items=readSnippets();
 list.innerHTML=items.length?items.map(function(item,index){return'<div class="snippet-item"><div class="snippet-item-head"><strong>'+esc(item.name)+'</strong><small>'+esc(item.language)+'</small></div><div class="snippet-actions"><button data-snippet-copy="'+index+'">COPY</button><button data-snippet-load="'+index+'">LOAD</button><button data-snippet-delete="'+index+'">DELETE</button></div></div>';}).join(""):'<div class="tracker-empty">Your saved snippets will appear here.</div>';
}
const saveSnippet=document.getElementById("snippetSaveBtn");
if(saveSnippet)saveSnippet.addEventListener("click",function(){
 const name=document.getElementById("snippetName").value.trim(),code=document.getElementById("snippetCode").value;if(!name||!code.trim())return;
 const items=readSnippets();items.unshift({name:name,language:document.getElementById("snippetLanguage").value,code:code});
 try{localStorage.setItem(snippetKey,JSON.stringify(items.slice(0,40)));}catch(e){}
 document.getElementById("snippetName").value="";document.getElementById("snippetCode").value="";renderSnippets();
});
const snippetList=document.getElementById("snippetList");
if(snippetList)snippetList.addEventListener("click",function(event){
 const button=event.target.closest("[data-snippet-copy],[data-snippet-load],[data-snippet-delete]");if(!button)return;
 const index=Number(button.dataset.snippetCopy||button.dataset.snippetLoad||button.dataset.snippetDelete),items=readSnippets(),item=items[index];if(!item)return;
 if(button.hasAttribute("data-snippet-copy")){if(navigator.clipboard)navigator.clipboard.writeText(item.code).catch(function(){});}
 if(button.hasAttribute("data-snippet-load")){document.getElementById("snippetName").value=item.name;document.getElementById("snippetLanguage").value=item.language;document.getElementById("snippetCode").value=item.code;}
 if(button.hasAttribute("data-snippet-delete")){items.splice(index,1);try{localStorage.setItem(snippetKey,JSON.stringify(items));}catch(e){}renderSnippets();}
});
renderSnippets();
function runPreview(){const source=document.getElementById("playgroundCode"),frame=document.getElementById("playgroundFrame");if(source&&frame)frame.srcdoc="<!doctype html><html><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'></head><body>"+source.value.slice(0,30000)+"</body></html>";}
const previewButton=document.getElementById("playgroundRun");if(previewButton){previewButton.addEventListener("click",runPreview);runPreview();}
function luminance(hex){const raw=hex.replace("#","");const values=[0,2,4].map(function(i){let v=parseInt(raw.slice(i,i+2),16)/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*values[0]+.7152*values[1]+.0722*values[2];}
function contrast(){
 const fg=document.getElementById("contrastForeground"),bg=document.getElementById("contrastBackground"),sample=document.getElementById("contrastSample"),out=document.getElementById("contrastResult");if(!fg||!bg||!sample||!out)return;
 sample.style.color=fg.value;sample.style.background=bg.value;const a=luminance(fg.value),b=luminance(bg.value),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 out.textContent=ratio.toFixed(2)+":1 · "+(ratio>=4.5?"AA NORMAL PASS":ratio>=3?"AA LARGE PASS":"CONTRAST TOO LOW");
}
["contrastForeground","contrastBackground"].forEach(function(id){const el=document.getElementById(id);if(el)el.addEventListener("input",contrast);});contrast();
})();
