const surveyData = {
    "questions": [
        {
            "id": 1,
            "text": "你家中有几个小孩？",
            "options": [
                {"text": "A一个", "next": 2},
                {"text": "B两个", "next": 2},
                {"text": "C三个", "next": 2},
                {"text": "D四个", "next": 2}
            ]
        },
        {
            "id": 2,
            "text": "你家中最大的小孩是儿子还是女儿（要填写本人的孩子）？",
            "options": [
                {"text": "A儿子", "next": 3},
                {"text": "B女儿", "next": 4}
            ]
        },
        {
            "id": 3,
            "text": "你大儿子是哪个时间段出生的？",
            "options": [
                {"text": "A上午", "next": 5},
                {"text": "B中午", "next": 6},
                {"text": "C下午", "next": 7},
                {"text": "D晚上", "next": 8},
                {"text": "E凌晨", "next": 9}
            ]
        },
        {
            "id": 4,
            "text": "你大女儿是哪个时间段出生的？",
            "options": [
                {"text": "A上午", "next": 10},
                {"text": "B中午", "next": 11},
                {"text": "C下午", "next": 12},
                {"text": "D晚上", "next": 13},
                {"text": "E凌晨", "next": 14}
            ]
        },
        {
            "id": 5,
            "text": "你大儿子是上午大概哪个时间段出生的？",
            "options": [
                {"text": "A上午5点到7点", "next": null},
                {"text": "B上午7点到9点", "next": null},
                {"text": "C上午9点到11点", "next": null}
            ]
        },
        {
            "id": 6,
            "text": "你大儿子中午大致哪个时间段出生的？",
            "options": [
                {"text": "A中午11点到下午1点", "next": null}
            ]
        },
        {
            "id": 7,
            "text": "你大儿子下午大概哪个时间段出生的？",
            "options": [
                {"text": "A下午1点到3点", "next": null},
                {"text": "B下午3点到5点", "next": null},
                {"text": "C下午5点到7点", "next": null}
            ]
        },
        {
            "id": 8,
            "text": "你大儿子晚上大概哪个时间段出生的？",
            "options": [
                {"text": "A晚上7点到9点", "next": null},
                {"text": "B晚上9点到11点", "next": null}
            ]
        },
        {
            "id": 9,
            "text": "你大儿子凌晨大概哪个时间段出生的？",
            "options": [
                {"text": "A凌晨11点到1点", "next": null},
                {"text": "B凌晨1点到3点", "next": null},
                {"text": "C凌晨3点到5点", "next": null}
            ]
        },
        {
            "id": 10,
            "text": "你大女儿是上午大概哪个时间段出生的？",
            "options": [
                {"text": "A上午5点到7点", "next": null},
                {"text": "B上午7点到9点", "next": null},
                {"text": "C上午9点到11点", "next": null}
            ]
        },
        {
            "id": 11,
            "text": "你大女儿中午大致哪个时间段出生的？",
            "options": [
                {"text": "A中午11点到下午1点", "next": null}
            ]
        },
        {
            "id": 12,
            "text": "你大女儿下午大概哪个时间段出生的？",
            "options": [
                {"text": "A下午1点到3点", "next": null},
                {"text": "B下午3点到5点", "next": null},
                {"text": "C下午5点到7点", "next": null}
            ]
        },
        {
            "id": 13,
            "text": "你大女儿晚上大概哪个时间段出生的？",
            "options": [
                {"text": "A晚上7点到9点", "next": null},
                {"text": "B晚上9点到11点", "next": null}
            ]
        },
        {
            "id": 14,
            "text": "你大女儿凌晨大概哪个时间段出生的？",
            "options": [
                {"text": "A凌晨11点到1点", "next": null},
                {"text": "B凌晨1点到3点", "next": null},
                {"text": "C凌晨3点到5点", "next": null}
            ]
        }
    ]
};

const questionContainer = document.getElementById('question-container');
const submitBtn = document.getElementById('submit-btn');

let currentQuestionId = 1;
let userAnswers = {};

function renderQuestion(questionId) {
    const question = surveyData.questions.find(q => q.id === questionId);
    if (!question) return;

    questionContainer.innerHTML = `
        <h2>${question.text}</h2>
        <div class="options-container">
            ${question.options.map(option => `<div class="option" data-next="${option.next}">${option.text}</div>`).join('')}
        </div>
    `;

    const options = questionContainer.querySelectorAll('.option');
    options.forEach(option => {
        option.addEventListener('click', () => {
            // Remove selected class from other options
            options.forEach(opt => opt.classList.remove('selected'));
            // Add selected class to the clicked option
            option.classList.add('selected');

            const nextQuestionId = parseInt(option.dataset.next);
            userAnswers[question.id] = option.textContent;

            if (nextQuestionId) {
                setTimeout(() => {
                    renderQuestion(nextQuestionId);
                }, 300); // Short delay for visual feedback
            } else {
                submitBtn.style.display = 'block';
            }
        });
    });
}

submitBtn.addEventListener('click', () => {
    localStorage.setItem('surveyAnswers', JSON.stringify(userAnswers));
    questionContainer.innerHTML = '<h2>感谢您的参与！</h2><p>您的答案已保存。</p><a href="results.html">查看结果</a>';
    submitBtn.style.display = 'none';
});

// Initial render
renderQuestion(currentQuestionId);