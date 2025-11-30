// --- GLOBAL VARIABLES ---
let allQuestions = []; // Stores all 50 questions from JSON
let quizQuestions = []; // Stores the 15 randomly selected questions
let currentQuestionIndex = 0; // The 'index' variable from step 4
let userResponses = []; // The array of objects to store user's answers (step 6)

// --- HELPER FUNCTIONS ---

// Function to shuffle an array (Fisher-Yates algorithm)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}


// Function to switch between pages/views
function showPage(pageId) {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
        page.classList.add('hidden');
    });
    document.getElementById(pageId).classList.add('active');
    document.getElementById(pageId).classList.remove('hidden');
}

// --- STEP 2: FETCH AND SELECT QUESTIONS ---
async function fetchAndSelectQuestions() {
    try {
        const response = await fetch('questions.json');
        allQuestions = await response.json();

        // Shuffle all questions
        shuffleArray(allQuestions);

        // Select the first 15 (Step 2)
        quizQuestions = allQuestions.slice(0, 15);

        // Start displaying the first question
        showPage('quiz-page');
        displayQuestion();

    } catch (error) {
        console.error("Error loading questions:", error);
        document.getElementById('error-message').textContent = "Could not load quiz questions.";
    }
}

function startQuiz() {
    fetchAndSelectQuestions();
    document.getElementById('next-button').addEventListener('click', nextQuestion);
}

// --- STEP 4 & 5: DISPLAY QUESTION AND HANDLE NEXT BUTTON ---

function displayQuestion() {
    if (currentQuestionIndex >= quizQuestions.length) {
        // All questions answered, go to results
        showResults();
        return;
    }

    const questionData = quizQuestions[currentQuestionIndex];
    
    // Update question number
    document.getElementById('question-number').textContent = `Question ${currentQuestionIndex + 1} of ${quizQuestions.length}`;
    
    // Update question text
    document.getElementById('question-text').textContent = questionData.question;
    
    const optionsContainer = document.getElementById('options-container');
    optionsContainer.innerHTML = ''; // Clear previous options
    
    // Create option buttons/radio inputs
    questionData.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option-item';
        
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'currentQuestion';
        radio.value = index;
        radio.id = `option-${index}`;
        
        const label = document.createElement('label');
        label.htmlFor = `option-${index}`;
        label.textContent = option;
        
        // Add event listener to enable the next button when an option is selected
        radio.addEventListener('change', () => {
            document.getElementById('next-button').disabled = false;
        });

        optionDiv.append(radio, label);
        optionsContainer.appendChild(optionDiv);
    });
    
    // Disable the next button until an answer is selected
    document.getElementById('next-button').disabled = true;

    // Change button text for the last question
    document.getElementById('next-button').textContent = 
        currentQuestionIndex === quizQuestions.length - 1 ? "Show Results" : "Next Question";
}

function nextQuestion() {
    const selectedOption = document.querySelector('input[name="currentQuestion"]:checked');
    
    if (!selectedOption) {
        document.getElementById('error-message').textContent = "Please select an answer before proceeding.";
        return;
    }
    document.getElementById('error-message').textContent = ""; // Clear error

    const providedAnswerIndex = parseInt(selectedOption.value);
    const currentQuestion = quizQuestions[currentQuestionIndex];
    
    // --- STEP 6: STORE USER'S RESPONSE ---
    const isCorrect = providedAnswerIndex === currentQuestion.answer;
    
    userResponses.push({
        quesId: currentQuestion.id, // Better to use a unique ID
        quesNo: currentQuestionIndex + 1,
        question: currentQuestion.question,
        options: currentQuestion.options,
        correctAnswerIndex: currentQuestion.answer,
        ansProvided: providedAnswerIndex,
        isCorrect: isCorrect
    });

    // Move to the next question (Step 5)
    currentQuestionIndex++;
    displayQuestion();
}

// --- STEP 7 & 8: CREATE RESULT PAGE ---
function showResults() {
    const correctCount = userResponses.filter(r => r.isCorrect).length;
    const incorrectCount = userResponses.length - correctCount;
    const marks = correctCount; // Assuming 1 mark per correct answer

    // Update result stats
    document.getElementById('marks').textContent = marks;
    document.getElementById('correct-count').textContent = correctCount;
    document.getElementById('incorrect-count').textContent = incorrectCount;

    // --- STEP 8 (OPTIONAL): SHOW ALL QUESTIONS WITH CORRECT ANSWERS ---
    const reviewContainer = document.getElementById('review-container');
    reviewContainer.innerHTML = '';

    userResponses.forEach(response => {
        const reviewItem = document.createElement('div');
        reviewItem.className = 'review-item';
        
        const statusClass = response.isCorrect ? 'correct-status' : 'incorrect-status';
        
        reviewItem.innerHTML = `
            <p><strong>Question ${response.quesNo}: ${response.question}</strong></p>
            <p class="${statusClass}">Your Answer: ${response.options[response.ansProvided]}</p>
            ${!response.isCorrect ? `<p style="color: green;">Correct Answer: ${response.options[response.correctAnswerIndex]}</p>` : ''}
            <hr>
        `;
        reviewContainer.appendChild(reviewItem);
    });

    // Show the results page
    showPage('result-page');
}

// Initial state: ensure the landing page is shown first
document.addEventListener('DOMContentLoaded', () => {
    showPage('landing-page');
});