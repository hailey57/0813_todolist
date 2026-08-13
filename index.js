// 필요한 요소들을 미리 찾아둡니다.
var addInput = document.querySelector(".add-input");
var addButton = document.querySelector(".add-btn");
var todoList = document.querySelector(".todo-list");
var resetButton = document.querySelector(".reset-btn");
var dateInput = document.querySelector(".date-input");

// 할 일 항목(li) 하나를 만들어주는 함수
// text: 할 일 내용, isDone: 완료 상태 여부
function createTodoItem(text, isDone) {
  var todoItem = document.createElement("li");
  todoItem.className = "todo-item";
  if (isDone) {
    todoItem.classList.add("todo-item--done");
  }

  // 할 일 내용을 담을 span을 만듭니다.
  var todoTextSpan = document.createElement("span");
  todoTextSpan.className = "todo-text";
  todoTextSpan.textContent = text;

  // 완료 버튼, 삭제 버튼을 담을 div를 만듭니다.
  var actionsDiv = document.createElement("div");
  actionsDiv.className = "todo-actions";

  // 완료 버튼을 만듭니다.
  var completeButton = document.createElement("button");
  completeButton.type = "button";
  completeButton.className = "complete-btn";
  completeButton.textContent = "완료";
  completeButton.onclick = toggleComplete;

  // 삭제 버튼을 만듭니다.
  var deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-btn";
  deleteButton.textContent = "X";
  deleteButton.onclick = deleteTodo;

  // 만든 요소들을 조립합니다.
  actionsDiv.appendChild(completeButton);
  actionsDiv.appendChild(deleteButton);
  todoItem.appendChild(todoTextSpan);
  todoItem.appendChild(actionsDiv);

  return todoItem;
}

// 할 일을 추가하는 함수
function addTodo(event) {
  // 버튼 클릭이나 Enter 키로 폼이 제출되면서 새로고침되는 것을 막습니다.
  event.preventDefault();

  // input에 입력된 값에서 앞뒤 공백을 제거합니다.
  var todoText = addInput.value.trim();

  // 아무것도 입력하지 않았다면 추가하지 않습니다.
  if (todoText === "") {
    return;
  }

  // 새로운 할 일 항목을 만들어서 목록에 추가합니다.
  var todoItem = createTodoItem(todoText, false);
  todoList.appendChild(todoItem);

  // input을 비워줍니다.
  addInput.value = "";

  // 바뀐 목록을 현재 선택된 날짜에 저장합니다.
  saveTodos();
}

// 추가 버튼을 클릭하면 addTodo 함수가 실행되게 합니다.
addButton.onclick = addTodo;

// input 안에서 Enter 키를 누르면 addTodo 함수가 실행되게 합니다.
addInput.onkeydown = function (event) {
  if (event.key === "Enter") {
    addTodo(event);
  }
};

// 완료 버튼을 클릭했을 때 실행되는 함수
function toggleComplete(event) {
  // 클릭한 버튼이 속한 할 일 항목(li)을 찾습니다.
  var todoItem = event.target.closest(".todo-item");

  // todo-item--done 클래스를 껐다 켰다 합니다.
  // 이미 있으면 제거되고(완료 취소), 없으면 추가됩니다(완료 처리).
  todoItem.classList.toggle("todo-item--done");

  // 바뀐 완료 상태를 현재 선택된 날짜에 저장합니다.
  saveTodos();
}

// 삭제 버튼을 클릭했을 때 실행되는 함수
function deleteTodo(event) {
  // 클릭한 버튼이 속한 할 일 항목(li)을 찾습니다.
  var todoItem = event.target.closest(".todo-item");

  // 해당 할 일 항목만 화면에서 제거합니다.
  todoItem.remove();

  // 바뀐 목록을 현재 선택된 날짜에 저장합니다.
  saveTodos();
}

// 이미 화면에 있는 할 일들의 완료/삭제 버튼에도 기능을 연결합니다.
var existingCompleteButtons = document.querySelectorAll(".complete-btn");
var existingDeleteButtons = document.querySelectorAll(".delete-btn");

existingCompleteButtons.forEach(function (button) {
  button.onclick = toggleComplete;
});

existingDeleteButtons.forEach(function (button) {
  button.onclick = deleteTodo;
});

// 초기화 버튼을 클릭했을 때 실행되는 함수
function resetTodos() {
  // 사용자에게 정말 삭제할지 확인창을 띄웁니다.
  var isConfirmed = confirm("모든 할 일을 삭제하시겠습니까?");

  // 취소를 눌렀다면 아무것도 하지 않고 함수를 끝냅니다.
  if (!isConfirmed) {
    return;
  }

  // 확인을 눌렀다면 목록 안의 모든 내용을 비웁니다.
  // (할 일이 하나도 없어도 innerHTML을 빈 문자열로 만드는 것은 오류가 나지 않습니다.)
  todoList.innerHTML = "";

  // 비워진 목록을 현재 선택된 날짜에 저장합니다.
  saveTodos();
}

// 초기화 버튼을 클릭하면 resetTodos 함수가 실행되게 합니다.
resetButton.onclick = resetTodos;

// ===== 여기서부터 날짜별 저장 기능 =====

// 오늘 날짜를 "YYYY-MM-DD" 형태의 글자로 만들어주는 함수
// (date input의 값 형식과 동일하게 맞춰줍니다.)
function getTodayDateString() {
  var today = new Date();
  var year = today.getFullYear();
  var month = String(today.getMonth() + 1).padStart(2, "0");
  var day = String(today.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

// 현재 선택된 날짜에 맞는 localStorage 저장 키를 만들어주는 함수
function getStorageKey(dateString) {
  return "todos-" + dateString;
}

// 현재 화면에 있는 할 일 목록을, 지금 선택된 날짜에 맞춰 localStorage에 저장하는 함수
function saveTodos() {
  var todos = [];

  var todoItems = todoList.querySelectorAll(".todo-item");
  todoItems.forEach(function (item) {
    var text = item.querySelector(".todo-text").textContent;
    var isDone = item.classList.contains("todo-item--done");
    todos.push({ text: text, done: isDone });
  });

  var key = getStorageKey(dateInput.value);
  localStorage.setItem(key, JSON.stringify(todos));
}

// 선택한 날짜에 저장되어 있던 할 일 목록을 불러와 화면에 표시하는 함수
function loadTodos(dateString) {
  // 먼저 화면에 있던 목록을 비웁니다.
  todoList.innerHTML = "";

  var key = getStorageKey(dateString);
  var savedText = localStorage.getItem(key);

  // 저장된 기록이 없는 날짜라면 빈 목록으로 둡니다.
  if (!savedText) {
    return;
  }

  var todos = JSON.parse(savedText);
  todos.forEach(function (todo) {
    var todoItem = createTodoItem(todo.text, todo.done);
    todoList.appendChild(todoItem);
  });
}

// 날짜를 바꾸면 그 날짜에 저장된 할 일 목록을 불러옵니다.
dateInput.onchange = function () {
  loadTodos(dateInput.value);
};

// ===== 페이지가 처음 열렸을 때 실행되는 부분 =====

// 날짜 input의 기본값을 오늘 날짜로 맞춥니다.
var todayDateString = getTodayDateString();
dateInput.value = todayDateString;

// 오늘 날짜에 저장된 기록이 있는지 확인합니다.
var savedForToday = localStorage.getItem(getStorageKey(todayDateString));

if (savedForToday) {
  // 저장된 기록이 있다면 그 내용을 불러와서 화면에 표시합니다.
  loadTodos(todayDateString);
} else {
  // 처음 방문이라 저장된 기록이 없다면,
  // 지금 화면에 보이는 예시 할 일들을 오늘 날짜 기록으로 저장해둡니다.
  saveTodos();
}
