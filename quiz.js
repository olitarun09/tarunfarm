// --- GLOBAL VARIABLES ---
// Note: We use an object to store user responses (key=question index) for easy access and updating
let allQuestions = []; // Stores all questions from the JSON file
let quizQuestions = []; // Stores the selected 15 questions
let currentQuestionIndex = 0; // Tracks the current question number displayed
let userResponses = {}; // Key: Question Index, Value: {ansProvided: 0, isCorrect: true, ...}


// --- HELPER FUNCTION: To toggle page visibility ---
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.add('hidden');
    });
    document.getElementById(pageId).classList.remove('hidden');
}

// --- CORE FUNCTION: Fetches questions and starts the quiz ---
async function fetchAndSelectQuestions() {
    try {
        // Ensure questions.json is in the same folder!
        const response = await fetch('questions.json'); 
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        allQuestions = await response.json();

        // Select 15 random questions (if more than 15 exist)
        quizQuestions = allQuestions
            .sort(() => 0.5 - Math.random())
            .slice(0, 15);
        
        currentQuestionIndex = 0;
        userResponses = {};

        // Now start the quiz
        showPage('quiz-page');
        displayQuestion();

    } catch (error) {
        console.error("Error loading questions:", error);
        alert("ERROR: Could not load quiz questions. Please ensure 'questions.json' is correct and in the same folder.");
        showPage('landing-page');
    }
}

// --- 1. START QUIZ FUNCTION (Called by the Start Quiz button) ---
function startQuiz() {
    // Attach event listeners only once
    document.getElementById('next-button').addEventListener('click', nextQuestion);
    // document.getElementById('prev-button').addEventListener('click', previousQuestion); // Already attached in HTML

    fetchAndSelectQuestions();
}

// --- 2. SAVE ANSWER FUNCTION ---
function saveCurrentAnswer() {
    const selectedOption = document.querySelector('input[name="currentQuestion"]:checked');
    const currentQuestion = quizQuestions[currentQuestionIndex];

    if (currentQuestion) {
        const providedAnswerIndex = selectedOption ? parseInt(selectedOption.value) : null;
        const isCorrect = providedAnswerIndex !== null ? providedAnswerIndex === currentQuestion.answer : null;
        
        // Store/Update user's response in the object
        userResponses[currentQuestionIndex] = {
            quesId: currentQuestion.id,
            quesNo: currentQuestionIndex + 1,
            question: currentQuestion.question,
            options: currentQuestion.options,
            correctAnswerIndex: currentQuestion.answer,
            ansProvided: providedAnswerIndex,
            isCorrect: isCorrect
        };
    }
}

// --- 3. DISPLAY QUESTION FUNCTION (Renders the current question) ---
function displayQuestion() {
    if (currentQuestionIndex >= quizQuestions.length) {
        showResults();
        return;
    }

    const questionData = quizQuestions[currentQuestionIndex];
    const savedResponse = userResponses[currentQuestionIndex]; 
    
    // Update header and question text
    document.getElementById('question-number').textContent = `Question ${currentQuestionIndex + 1} of ${quizQuestions.length}`;
    document.getElementById('question-text').textContent = questionData.question;
    
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = ''; 

    questionData.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option-item';
        
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'currentQuestion';
        radio.value = index;
        radio.id = `option-${index}`;
        
        // Pre-select the answer if it was previously saved
        if (savedResponse && savedResponse.ansProvided === index) {
            radio.checked = true;
        }

        const label = document.createElement('label');
        label.htmlFor = `option-${index}`;
        label.textContent = option;
        
        radio.addEventListener('change', updateNavigationButtons);
        optionDiv.append(radio, label);
        optionsContainer.appendChild(optionDiv);
    });
    
    updateNavigationButtons(); 

    // Animation: Start fade-in effect
    const quizPage = document.getElementById('quiz-page');
    quizPage.classList.remove('fade-out');
    quizPage.classList.add('fade-in');
}

// --- 4. PREVIOUS QUESTION FUNCTION ---
function previousQuestion() {
    if (currentQuestionIndex > 0) {
        saveCurrentAnswer(); // Save current state
        
        const quizPage = document.getElementById('quiz-page');
        quizPage.classList.add('fade-out');

        setTimeout(() => {
            currentQuestionIndex--;
            displayQuestion();
        }, 400); 
    }
}

// --- 5. NEXT QUESTION FUNCTION ---
function nextQuestion() {
    const selectedOption = document.querySelector('input[name="currentQuestion"]:checked');
    
    // Check if an answer is selected
    if (!selectedOption) {
        document.getElementById('error-message').textContent = "Please select an answer before proceeding.";
        return;
    }
    document.getElementById('error-message').textContent = ""; 

    saveCurrentAnswer(); // Save the answer before moving

    const quizPage = document.getElementById('quiz-page');
    quizPage.classList.add('fade-out'); // Start fade-out animation

    setTimeout(() => {
        if (currentQuestionIndex < quizQuestions.length - 1) {
            currentQuestionIndex++;
            displayQuestion();
        } else {
            showResults(); // Last question, show results
        }
        quizPage.classList.remove('fade-out'); 
    }, 400); 
}

// --- 6. UPDATE NAVIGATION BUTTONS (Enables/Disables buttons) ---
function updateNavigationButtons() {
    const selectedOption = document.querySelector('input[name="currentQuestion"]:checked');
    const nextButton = document.getElementById('next-button');
    const prevButton = document.getElementById('prev-button');
    
    // Check if answer is currently selected OR if an answer was saved previously
    const isAnswered = selectedOption || (userResponses[currentQuestionIndex] && userResponses[currentQuestionIndex].ansProvided !== null);
    
    // Next Button Logic
    nextButton.disabled = !isAnswered;
    nextButton.textContent = currentQuestionIndex === quizQuestions.length - 1 ? "Show Results" : "Next Question";

    // Previous Button Logic
    prevButton.disabled = currentQuestionIndex === 0;
}


// --- 7. SHOW RESULTS FUNCTION ---
function showResults() {
    // 1. Calculate Results
    const responsesArray = Object.values(userResponses).filter(r => r.ansProvided !== null);
    const correctCount = responsesArray.filter(r => r.isCorrect).length;
    const totalQuestions = quizQuestions.length;
    const incorrectCount = totalQuestions - correctCount;

    // 2. Display Stats
    document.getElementById('marks').textContent = correctCount;
    document.getElementById('correct-count').textContent = correctCount;
    document.getElementById('incorrect-count').textContent = incorrectCount;
    
    // 3. Display Review
    const reviewContainer = document.getElementById('review-container');
    reviewContainer.innerHTML = '';
    
    responsesArray.forEach(response => {
        const reviewItem = document.createElement('div');
        reviewItem.className = 'review-item';

        const statusClass = response.isCorrect ? 'correct-status' : 'incorrect-status';
        const statusText = response.isCorrect ? 'Correct!' : 'Incorrect.';
        
        reviewItem.innerHTML = `
            <p><strong>Q${response.quesNo}: ${response.question}</strong></p>
            <p class="${statusClass}">Status: ${statusText}</p>
            ${response.isCorrect ? '' : `
                <p>Your Answer: ${response.options[response.ansProvided]}</p>
                <p>Correct Answer: ${response.options[response.correctAnswerIndex]}</p>
            `}
            <hr>
        `;
        reviewContainer.appendChild(reviewItem);
    });


    // 4. Show the results page
    showPage('result-page');
}

// --- INITIALIZER ---
document.addEventListener('DOMContentLoaded', () => {
    // Ensure the landing page is shown first when the page loads
    showPage('landing-page');
});