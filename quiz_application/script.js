document.addEventListener('DOMContentLoaded', () => {
  const startbtn = document.getElementById("start-btn");
  const nextbtn = document.getElementById("next-btn");
  const restartbtn = document.getElementById("restart-btn");
  const questionContainer = document.getElementById("question-container");
  const questionText = document.getElementById("question-text");
  const choicesList = document.getElementById("choices-list");
  const resultContainer = document.getElementById("result-container");
  const scoreDisplay = document.getElementById("score");

  const questions = [
    {
      questionText: "What is the capital of France?",
      choices: ["Berlin", "Madrid", "Paris", "Rome"],
      correctAnswer: "Paris"
    },
    {
      questionText: "Which data structure uses FIFO principle?",
      choices: ["Stack", "Queue", "Tree", "Graph"],
      correctAnswer: "Queue"
    },
    {
      questionText: "What is the output of 2 + '2' in JavaScript?",
      choices: ["4", "'4'", "'22'", "Error"],
      correctAnswer: "'22'"
    },
    {
      questionText: "Which keyword is used to create a function in JavaScript?",
      choices: ["func", "function", "def", "lambda"],
      correctAnswer: "function"
    },
    {
      questionText: "Which sorting algorithm has the average case time complexity of O(n log n)?",
      choices: ["Bubble Sort", "Quick Sort", "Insertion Sort", "Selection Sort"],
      correctAnswer: "Quick Sort"
    }
  ];

  let currentQuestionIndex = 0;
  let score = 0;
  let hasAnswered = false;

  startbtn.addEventListener('click', startQuiz);
  nextbtn.addEventListener('click', () => {
    currentQuestionIndex++;
    if(currentQuestionIndex < questions.length) {
      showQuestion();
    } else {
      showResult();
    }
  });
  restartbtn.addEventListener('click', () => {
    currentQuestionIndex = 0;
    score = 0;
    resultContainer.classList.add('hidden');
    startQuiz();
  });

  function startQuiz() {
    startbtn.classList.add('hidden');
    resultContainer.classList.add('hidden');
    questionContainer.classList.remove('hidden');
    score = 0;
    currentQuestionIndex = 0;
    showQuestion();
  }

  function showQuestion() {
    hasAnswered = false;
    nextbtn.classList.add('hidden');
    questionText.textContent = questions[currentQuestionIndex].questionText;
    choicesList.innerHTML = "";
    questions[currentQuestionIndex].choices.forEach(choice => {
      const li = document.createElement('li');
      li.textContent = choice;
      li.tabIndex = 0;
      li.addEventListener('click', () => selectAnswer(li, choice));
      li.addEventListener('keypress', (e) => {
        if (e.key === "Enter") selectAnswer(li, choice);
      });
      choicesList.appendChild(li);
    });
  }

  function selectAnswer(selectedLi, choice) {
    if (hasAnswered) return;
    hasAnswered = true;

    const correctAnswer = questions[currentQuestionIndex].correctAnswer;
    const choices = choicesList.querySelectorAll("li");
    choices.forEach(li => {
      li.classList.add("disabled");
      li.style.pointerEvents = "none";
      if (li.textContent === correctAnswer) {
        li.classList.add("selected");
      }
    });

    if (choice === correctAnswer) {
      score++;
      selectedLi.classList.add("selected");
    } else {
      selectedLi.classList.add("wrong");
    }

    nextbtn.classList.remove('hidden');
  }

  function showResult() {
    questionContainer.classList.add('hidden');
    resultContainer.classList.remove('hidden');
    scoreDisplay.textContent = `${score} out of ${questions.length}`;
    startbtn.classList.remove('hidden');
  }
});
