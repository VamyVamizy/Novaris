const codeEditor = document.querySelector('#codeEditor');
const outputScreen = document.querySelector('#outputScreen');
const lineNumbers = document.querySelector('#lineNumbers');
const lessonNav = document.querySelector('#lessonNav');
const runButton = document.querySelector('#runButton');
const nextButton = document.querySelector('#nextButton');
const clearButton = document.querySelector('#clearButton');
const resetButton = document.querySelector('#resetButton');
const progressResetButton = document.querySelector('#progressResetButton');
const previewFrame = document.querySelector('#previewFrame');
const cssFileTab = document.querySelector('#cssFileTab');
const htmlFileTab = document.querySelector('#htmlFileTab');
const htmlViewer = document.querySelector('#htmlViewer');
const editorWrap = document.querySelector('.editor-wrap');
const progressText = document.querySelector('#progressText');
const progressBar = document.querySelector('#progressBar');
const moduleLabel = document.querySelector('#moduleLabel');
const fileName = document.querySelector('#fileName');
const languageLabel = document.querySelector('#languageLabel');
const taskNumber = document.querySelector('#taskNumber');
const taskType = document.querySelector('#taskType');
const taskTitle = document.querySelector('#taskTitle');
const taskDescription = document.querySelector('#taskDescription');
const taskSections = document.querySelector('#taskSections');
const taskExample = document.querySelector('#taskExample');
const taskReferenceBlock = document.querySelector('#taskReferenceBlock');
const taskReference = document.querySelector('#taskReference');
const runLabel = document.querySelector('#runLabel');
const imageAsset = '/img/herta.png';
const startingCode = {
    htmlHeading: '<!doctype html>\n<html>\n  <body>\n    <!-- Add your h1 here -->\n  </body>\n</html>',
    htmlParagraph: '<!doctype html>\n<html>\n  <body>\n    <h1>My website</h1>\n    <!-- Add a paragraph here -->\n  </body>\n</html>',
    htmlImage: '<main>\n  <h1>My gallery</h1>\n  <!-- Add the herta image below -->\n  <!-- Use: /img/herta.png -->\n</main>',
    htmlLink: '<nav>\n  <!-- Add a working link with an href -->\n</nav>',
    htmlComplete: '<header>\n  <h1>Northstar Studio</h1>\n</header>\n<main>\n  <!-- Add a paragraph, the image with alt text, and a working link -->\n</main>',
    cssColor: 'body {\n  /* Set both a background and text color */\n}',
    cssBorder: '.museum-label {\n  /* Add a border and a little visual style */\n}',
    cssSpacing: '.recipe-card {\n  /* Practice margin and padding */\n}',
    cssSelectors: '/* Style an element by id and a group by class */\n',
    cssFlexbox: '.photo-strip {\n  /* Arrange the photos with Flexbox */\n}',
    cssComplete: 'body {\n  background: #fff8ed;\n}\n\n/* Style the .recipe-card shown in the reference */',
    jsVariables: '// Store your site name in a variable\n',
    jsIf: 'const isOpen = true;\n\n// Show a different message depending on the state\n',
    jsLoops: 'const topics = ["HTML", "CSS", "JavaScript"];\n\n// Loop through the topics\n',
    jsFunction: '// Create a function that returns a greeting\n',
    jsProject: 'const button = document.querySelector("#countButton");\nlet clicks = 0;\n\n// Add a click listener that increases clicks and updates the button text\n'
};

const has = (pattern, flags = 'i') => code => new RegExp(pattern, flags).test(code);
const lessons = [
    {
        phase: 'HTML',
        file: 'index.html',
        title: 'Create a heading.',
        description: 'Build the first piece of your website by adding an h1 heading to the page.',
        example: '<h1>Planetarium</h1>',
        code: startingCode.htmlHeading, check: has('<h1(?:\\s[^>]*)?>[\\s\\S]*?<\\/h1>')
    },
    {
        phase: 'HTML',
        file: 'index.html',
        title: 'Create paragraphs.',
        description: 'Add readable content to your page with a paragraph element.',
        example: '<p>Saturn is famous for its bright rings.</p>',
        code: startingCode.htmlParagraph, check: has('<p(?:\\s[^>]*)?>[\\s\\S]*?<\\/p>')
    },
    {
        phase: 'HTML',
        file: 'index.html',
        title: 'Add an image.',
        description: 'The example uses an orchid; adapt its image-and-alt-text pattern using the provided /img/herta.png image so your page shows visual content accessibly.',
        example: '<img src="orchid.jpg" alt="A purple orchid">',
        code: startingCode.htmlImage, check: code => has('<img[^>]+src=["\'][^"\']+["\'][^>]+alt=["\'][^"\']+["\']')(code) && /herta\.png/i.test(code)
    },
    {
        phase: 'HTML',
        file: 'index.html',
        title: 'Create a working link.',
        description: 'Connect your page to another destination with an anchor and a real href.',
        example: '<a href="https://www.nasa.gov">Explore space</a>',
        code: startingCode.htmlLink, check: has('<a[^>]+href=["\']https?://[^"\']+["\'][^>]*>[\\s\\S]*?<\\/a>')
    },
    {
        phase: 'HTML',
        file: 'index.html',
        title: 'Build a complete webpage.',
        description: 'Keep the provided header and heading. In <main>, add one paragraph, the provided image with alt text, and a link with a real URL. The finished page should include a heading, paragraph, image, and working link.',
        example: [
            '<header>',
            '  <h1>Community Garden</h1>',
            '</header>',
            '<main>',
            '  <p>Neighbors grow fresh vegetables together.</p>',
            '  <img src="seedlings.jpg" alt="Young plants in a garden bed">',
            '  <a href="https://example.com/gardening">Learn about gardening</a>',
            '</main>'
        ].join('\n'),
        code: startingCode.htmlComplete, check: code => has('<h1>')(code) && has('<p>')(code) && has('<img[^>]+src=')(code) && has('<a[^>]+href=')(code)
    },
    {
        phase: 'HTML', module: 'HTML Deep Dive', file: 'index.html',
        title: 'Build a clear heading hierarchy.',
        description: 'Organize a long page so people and assistive technology can understand its structure.',
        sections: [
            { heading: 'Heading levels', body: 'Use one h1 for the page topic, then h2 headings for major sections. Use h3 for a subsection inside an h2 section; do not choose a heading just because of its visual size.' },
            { heading: 'Semantic landmarks', body: 'Use header, nav, main, and footer to describe the purpose of page regions. A page should have one main content area.' },
            { heading: 'Your task', body: 'Create a page heading, a main landmark, and two sections with h2 headings. Give each section a short paragraph.' }
        ],
        example: '<header><h1>Field Guide</h1></header>\n<main>\n  <section><h2>Habitats</h2><p>Explore local habitats.</p></section>\n  <section><h2>Wildlife</h2><p>Meet the animals that live here.</p></section>\n</main>',
        code: '<header>\n  <!-- Add the page h1 -->\n</header>\n<main>\n  <!-- Add two sections, each with an h2 and paragraph -->\n</main>',
        check: code => /<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>/i.test(code) && /<main[\s>]/i.test(code) && (code.match(/<h2(?:\s[^>]*)?>/gi) || []).length >= 2 && (code.match(/<section(?:\s[^>]*)?>/gi) || []).length >= 2
    },
    {
        phase: 'HTML', module: 'HTML Deep Dive', file: 'index.html',
        title: 'Create an accessible form.',
        description: 'Forms collect information. Pair every input with a visible label so its purpose is clear.',
        sections: [
            { heading: 'Labels and inputs', body: 'A label for value must exactly match an input id. This connection lets people click the label and helps screen readers announce the field.' },
            { heading: 'Useful input types', body: 'Choose a type that fits the answer, such as email for an email address. Add a name so submitted data has a meaningful key.' },
            { heading: 'Your task', body: 'Add a form with a labeled email input and a submit button. Keep the label text visible.' }
        ],
        example: '<form>\n  <label for="email">Email address</label>\n  <input id="email" name="email" type="email">\n  <button type="submit">Join</button>\n</form>',
        code: '<form>\n  <!-- Add a label and matching email input -->\n  <!-- Add a submit button -->\n</form>',
        check: code => /<form[\s>]/i.test(code) && /<label[^>]+for=["'][^"']+["']/i.test(code) && /<input[^>]+type=["']email["']/i.test(code) && /<button[^>]*type=["']submit["']/i.test(code)
    },
    {
        phase: 'HTML', module: 'HTML Deep Dive', file: 'index.html',
        title: 'Describe images and links well.',
        description: 'Make visual content understandable and links predictable with clear text alternatives.',
        sections: [
            { heading: 'Alternative text', body: 'Write alt text that conveys the useful information in an image. For a decorative image, use alt="" so it can be skipped.' },
            { heading: 'Link purpose', body: 'Link text should make sense out of context. Prefer “Read the trail guide” over vague text such as “click here”.' },
            { heading: 'Your task', body: 'Add an image with descriptive alt text and a link whose wording explains where it goes.' }
        ],
        example: '<img src="trail.jpg" alt="A wooden path through a pine forest">\n<a href="https://example.com/trails">Read the trail guide</a>',
        code: '<!-- Add an image with a src and descriptive alt text -->\n<!-- Add a link with a real URL and descriptive text -->',
        check: code => /<img[^>]+src=["'][^"']+["'][^>]+alt=["'][^"']+["']/i.test(code) && /<a[^>]+href=["']https?:\/\/[^"']+["'][^>]*>[\s\S]*?<\/a>/i.test(code)
    },
    {
        phase: 'CSS',
        file: 'style.css',
        title: 'Change text and background colors.',
        description: 'Set a background color and a text color to establish your page palette.',
        example: 'body { color: midnightblue; background-color: #e8f4ff; }',
        reference: '<body>\n  <h1 id="planet-title">Solar System</h1>\n  <article class="museum-label">Museum exhibit</article>\n  <div class="photo-strip">...photos...</div>\n  <article class="recipe-card">Recipe details</article>\n</body>',
        code: startingCode.cssColor, check: code => has('background(?:-color)?\\s*:\\s*[^;]+;?')(code) && has('(?<!background-)color\\s*:\\s*[^;]+;?')(code)
    },
    {
        phase: 'CSS',
        file: 'style.css',
        title: 'Add borders and styling.',
        description: 'Give a component a visible border, radius, or shadow so it feels designed.',
        example: '.museum-label { border: 2px solid teal; border-radius: 6px; }',
        reference: '<article class="museum-label">Museum exhibit</article>',
        code: startingCode.cssBorder, check: has('border\\s*:\\s*[^;]+;?')
    },
    {
        phase: 'CSS',
        file: 'style.css',
        title: 'Practice margins and padding.',
        description: 'Use margin and padding to control the space around and inside your elements.',
        example: '.recipe-card { margin: 12px auto; padding: 20px; }',
        reference: '<article class="recipe-card">Recipe details</article>',
        code: startingCode.cssSpacing, check: code => has('margin\\s*:\\s*[^;]+;?')(code) && has('padding\\s*:\\s*[^;]+;?')(code)
    },
    {
        phase: 'CSS',
        file: 'style.css',
        title: 'Use IDs and classes.',
        description: 'Use # with the unique ID and . with a class name. The reference shows the exact ID and classes available in the preview; style the heading and both repeated cards.',
        example: '#id-name { color: navy; }\n.card-name { padding: 12px; }',
        reference: '<h1 id="planet-title">Solar System</h1>\n<article class="moon-card">Europa</article>\n<article class="moon-card">Titan</article>',
        code: startingCode.cssSelectors, check: code => /#[a-z][\w-]*\s*\{/.test(code) && /\.[a-z][\w-]*\s*\{/.test(code)
    },
    {
        phase: 'CSS',
        file: 'style.css',
        title: 'Practice Flexbox.',
        description: 'Use the .photo-strip container shown in the reference. Set it to display: flex to arrange its child photos in a row.',
        example: '.photo-strip { display: flex; gap: 12px; }',
        reference: '<div class="photo-strip">\n  <div class="photo">Mountain photo</div>\n  <div class="photo">Lake photo</div>\n</div>',
        code: startingCode.cssFlexbox, check: has('display\\s*:\\s*flex')
    },
    {
        phase: 'CSS',
        file: 'style.css',
        title: 'Style a complete webpage.',
        description: 'Write a body rule for the page background, text color, font, and spacing. Then style the .recipe-card shown in the reference with padding and a border.',
        example: `.playlist-title { color: #243b2a; font-family: Georgia, serif; }\n.track { background: #eef8ee; padding: 14px; border: 1px solid #8aab8e; }`,
        reference: '<body>\n  <h1 id="planet-title">Solar System</h1>\n  <article class="museum-label">Museum exhibit</article>\n  <div class="photo-strip">...photos...</div>\n  <article class="recipe-card">Recipe details</article>\n</body>',
        code: startingCode.cssComplete, check: code => has('body\\s*\\{')(code) && has('background\\s*:', 'i')(code) && has('(font|color|padding|margin)\\s*:', 'i')(code) && /[.#][a-z][\w-]*\s*\{/.test(code)
    },
    {
        phase: 'CSS', module: 'CSS Deep Dive', file: 'style.css',
        title: 'Make a layout responsive.',
        description: 'Use a media query to adapt a layout when the available screen width changes.',
        sections: [
            { heading: 'Mobile-first thinking', body: 'Start with a layout that works in a narrow column. Add a min-width media query when there is enough room for extra columns.' },
            { heading: 'Breakpoints', body: 'Choose a breakpoint where the content needs it, rather than targeting a particular device. Inside the query, ordinary CSS rules still apply.' },
            { heading: 'Your task', body: 'Write a media query at 700px or wider and make .recipe-card use a two-column grid there.' }
        ],
        example: '@media (min-width: 700px) {\n  .recipe-card { display: grid; grid-template-columns: 1fr 1fr; }\n}',
        reference: '<article class="recipe-card">\n  <img class="recipe-photo">\n  <div class="recipe-details">Ingredients and steps</div>\n</article>',
        code: '/* Add a min-width media query */\n',
        check: code => /@media\s*\(\s*min-width\s*:\s*\d+px\s*\)\s*\{/i.test(code) && /\.recipe-card\s*\{[\s\S]*?display\s*:\s*grid/i.test(code)
    },
    {
        phase: 'CSS', module: 'CSS Deep Dive', file: 'style.css',
        title: 'Design a card grid.',
        description: 'CSS Grid makes it easy to align cards in columns while keeping their gaps consistent.',
        sections: [
            { heading: 'Grid tracks', body: 'grid-template-columns defines the columns. The repeat() and minmax() functions can let cards fit available space without becoming too narrow.' },
            { heading: 'Flexible columns', body: 'The fr unit divides leftover space. auto-fit creates as many columns as will fit, which is useful for galleries and card collections.' },
            { heading: 'Your task', body: 'Turn .card-grid into a responsive grid with columns at least 220px wide and a 16px gap.' }
        ],
        example: '.card-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));\n  gap: 16px;\n}',
        reference: '<div class="card-grid"><article class="card">One</article><article class="card">Two</article></div>',
        code: '.card-grid {\n  /* Add a responsive grid definition */\n}',
        check: code => /\.card-grid\s*\{/i.test(code) && /display\s*:\s*grid/i.test(code) && /grid-template-columns\s*:\s*repeat\(auto-fit,\s*minmax\(220px,\s*1fr\)\)/i.test(code) && /gap\s*:\s*16px/i.test(code)
    },
    {
        phase: 'CSS', module: 'CSS Deep Dive', file: 'style.css',
        title: 'Style interactive states.',
        description: 'Give links and buttons clear hover and keyboard-focus states so interaction is easy to follow.',
        sections: [
            { heading: 'Pseudo-classes', body: ':hover applies while a pointer is over an element. :focus-visible highlights controls reached with a keyboard.' },
            { heading: 'Visible focus', body: 'Do not remove the browser outline without replacing it. A strong outline helps keyboard users see where they are on the page.' },
            { heading: 'Your task', body: 'Add a visible focus-visible outline for buttons and a hover color change for links.' }
        ],
        example: 'button:focus-visible { outline: 3px solid #e08b36; outline-offset: 3px; }\na:hover { color: #174f87; }',
        code: '/* Add :focus-visible and :hover rules */\n',
        check: code => /button:focus-visible\s*\{[\s\S]*?outline\s*:/i.test(code) && /a:hover\s*\{[\s\S]*?color\s*:/i.test(code)
    },
    {
        phase: 'JavaScript',
        file: 'script.js',
        title: 'Use variables.',
        description: 'Store information in variables so your website can reuse and update it.',
        example: 'const planetCount = 8;',
        code: startingCode.jsVariables, check: code => /(?:const|let|var)\s+\w+\s*=/.test(code)
    },
    {
        phase: 'JavaScript',
        file: 'script.js',
        title: 'Make decisions with if-statements.',
        description: 'Show different behavior when a condition is true or false.',
        example: 'if (hasTicket) { console.log("Welcome to the concert"); }',
        code: startingCode.jsIf, check: has('if\\s*\\([^)]*\\)\\s*\\{')
    },
    {
        phase: 'JavaScript',
        file: 'script.js',
        title: 'Repeat work with loops.',
        description: 'Use a loop to process every item in a list without repeating yourself.',
        example: 'for (const color of colors) { console.log(color); }',
        code: startingCode.jsLoops, check: code => /for\s*\([^)]*(?:of|;)[^)]*\)\s*\{/.test(code)
    },
    {
        phase: 'JavaScript',
        file: 'script.js',
        title: 'Create a function.',
        description: 'Package a reusable action inside a function and call it from your program.',
        example: 'function doubleScore(score) { return score * 2; }\nconsole.log(doubleScore(5));',
        code: startingCode.jsFunction, check: code => /function\s+\w+\s*\([^)]*\)\s*\{/.test(code) && /\w+\s*\(/.test(code.replace(/function\s+\w+\s*\([^)]*\)/, ''))
    },
    {
        phase: 'JavaScript',
        file: 'script.js',
        title: 'Build an interactive clicker.',
        description: 'The starter already finds the clicker button and creates a clicks counter. Add a click listener to that button; its callback runs on every click. Inside it, add 1 to clicks, then set button.textContent to a message that includes the updated number. In the fuel example, fuel -= 5 changes a number and textContent displays the result; use the same two-step idea, but count clicks upward by one. Note the exact spelling: textContent, not textContext. Test your result by clicking the preview button.',
        example: `// A different example: a button uses fuel\nconst fuelButton = document.querySelector("#fuelButton");\nlet fuel = 50;\n\n// Run this callback whenever the fuel button is clicked\nfuelButton.addEventListener("click", () => {\n  fuel -= 5; // Change the number\n  fuelButton.textContent = "Fuel left: " + fuel; // Display the new number\n});`,
        id: 'js-clicker',
        code: startingCode.jsProject, check: code => /button\s*\.\s*addEventListener\s*\(\s*["']click["']/.test(code) && /clicks\s*(?:\+\+|\+=\s*1|=\s*clicks\s*\+\s*1)/.test(code) && /button\s*\.\s*textContent\s*=/.test(code)
    },
    {
        phase: 'JavaScript', module: 'JavaScript Deep Dive', file: 'script.js',
        title: 'Transform data with arrays.',
        description: 'Use array methods to turn a collection of values into useful output.',
        sections: [
            { heading: 'map()', body: 'map() calls a function for each item and returns a new array with the results. It does not change the original array.' },
            { heading: 'Template strings', body: 'Backticks let you embed an expression with ${...}, which is handy when building a message from each item.' },
            { heading: 'Your task', body: 'Use map() to create a labels array where each topic becomes “Topic: ” followed by its name, then log the labels.' }
        ],
        example: 'const labels = topics.map(topic => `Topic: ${topic}`);\nconsole.log(labels);',
        code: 'const topics = ["HTML", "CSS", "JavaScript"];\n\n// Use map() to make and log a labels array\n',
        check: code => /\.map\s*\(/.test(code) && /console\s*\.\s*log\s*\(/.test(code)
    },
    {
        phase: 'JavaScript', module: 'JavaScript Deep Dive', file: 'script.js',
        title: 'Render a list from data.',
        description: 'Build page content from an array instead of manually repeating the same HTML.',
        sections: [
            { heading: 'Select a container', body: 'querySelector() finds the first matching element. Keep a reference to the container that will hold your generated list.' },
            { heading: 'Create elements safely', body: 'Create an li for each value and assign its textContent. This treats the value as text rather than interpreting it as HTML.' },
            { heading: 'Your task', body: 'Loop over topics, create an li for each one, and append each li to the provided ul.' }
        ],
        example: 'const list = document.querySelector("#topicList");\nfor (const topic of topics) {\n  const item = document.createElement("li");\n  item.textContent = topic;\n  list.append(item);\n}',
        reference: '<ul id="topicList"></ul>',
        code: 'const topics = ["HTML", "CSS", "JavaScript"];\nconst list = document.querySelector("#topicList");\n\n// Create and append an li for each topic\n',
        check: code => /for\s*\([^)]*\bof\s+topics[^)]*\)\s*\{/.test(code) && /document\s*\.\s*createElement\s*\(["']li["']\)/.test(code) && /list\s*\.\s*append\s*\(/.test(code)
    },
    {
        phase: 'JavaScript', module: 'JavaScript Deep Dive', file: 'script.js',
        title: 'Validate a form on submit.',
        description: 'Listen for a form submission and show useful feedback when the required information is missing.',
        sections: [
            { heading: 'Listen to submit', body: 'Attach a submit listener to the form. Calling preventDefault() keeps the browser from navigating away while your code checks the values.' },
            { heading: 'Read and respond', body: 'Read the email field value, then update a message element with textContent. A concise message tells the visitor what to do next.' },
            { heading: 'Your task', body: 'Add a submit listener, prevent the default action, and show a message in #formMessage using textContent.' }
        ],
        example: 'form.addEventListener("submit", event => {\n  event.preventDefault();\n  message.textContent = "Thanks for signing up!";\n});',
        reference: '<form id="signupForm">...</form>\n<p id="formMessage"></p>',
        code: 'const form = document.querySelector("#signupForm");\nconst message = document.querySelector("#formMessage");\n\n// Add the submit handler and update the message\n',
        check: code => /form\s*\.\s*addEventListener\s*\(\s*["']submit["']/.test(code) && /preventDefault\s*\(/.test(code) && /message\s*\.\s*textContent\s*=/.test(code)
    }
];

lessons.forEach(lesson => { lesson.module ||= `${lesson.phase} Foundations`; });
const moduleNames = [...new Set(lessons.map(lesson => lesson.module))];
const isOptionalLesson = index => lessons[index].module.endsWith('Deep Dive');
const requiredLessonIndexes = lessons.map((_, index) => index).filter(index => !isOptionalLesson(index));
const previousRequiredLesson = index => requiredLessonIndexes.filter(requiredIndex => requiredIndex < index).at(-1);
const nextLesson = index => {
    if (!isOptionalLesson(index)) return lessons.findIndex((_, nextIndex) => nextIndex > index && !isOptionalLesson(nextIndex));
    return index + 1 < lessons.length ? index + 1 : -1;
};
const curriculumVersion = 'website-builder-v5';

function normalizeSavedProgress(savedState) {
    if (!savedState || !Array.isArray(savedState.completed)) return [];

    if (savedState.version === curriculumVersion) return savedState.completed;
    if (savedState.version === 'website-builder-v4') return savedState.completed;

    if (savedState.version === 'website-builder-v3') {
        return savedState.completed.map(index => index < 5 ? index : index < 10 ? index + 3 : index + 6);
    }

    if (savedState.version === 'website-builder-v2') {
        return savedState.completed.filter(index => index !== 14)
            .map(index => index < 5 ? index : index < 10 ? index + 3 : index + 6);
    }

    return [];
}

let completed = lessons.map(() => false);
let currentIndex = requiredLessonIndexes[0];
let currentCode = '';

async function loadAccountProgress() {
    try {
        const response = await fetch('/api/progress', { headers: { Accept: 'application/json' } });
        if (!response.ok) throw new Error(`Progress load failed (${response.status})`);

        const accountState = await response.json();
        let savedCompletion = normalizeSavedProgress(accountState);

        if (savedCompletion.length === 0) {
            let localState = {};
            try {
                localState = JSON.parse(localStorage.getItem('codeLabCompletion') || '{}');
            } catch {
                localState = {};
            }

            savedCompletion = normalizeSavedProgress(localState);
            if (savedCompletion.length > 0) {
                await saveProgress();
            }
        }

        completed = lessons.map((_, index) => savedCompletion.includes(index));
    } catch (error) {
        console.warn(error);
        completed = lessons.map(() => false);
    }

    currentIndex = requiredLessonIndexes.find(index => !completed[index]);
    if (currentIndex === undefined) currentIndex = requiredLessonIndexes.at(-1);
    renderLesson();
}

function showProjectFile(showHtml) {
        const showReadOnlyHtml = lessons[currentIndex].phase === 'CSS' && showHtml;
        codeEditor.hidden = showReadOnlyHtml;
        lineNumbers.hidden = showReadOnlyHtml;
        htmlViewer.hidden = !showReadOnlyHtml;
        resetButton.hidden = showReadOnlyHtml;
        cssFileTab.classList.toggle('is-active', !showReadOnlyHtml);
        htmlFileTab.classList.toggle('is-active', showReadOnlyHtml);
        cssFileTab.setAttribute('aria-selected', String(!showReadOnlyHtml));
        htmlFileTab.setAttribute('aria-selected', String(showReadOnlyHtml));
        editorWrap.classList.toggle('is-readonly-view', showReadOnlyHtml);
        languageLabel.textContent = showReadOnlyHtml ? 'HTML · READ ONLY' : lessons[currentIndex].phase;
        if (showReadOnlyHtml) updateHtmlViewer();
}

function getCssPreviewMarkup() {
        return `<main>
    <h1 id="planet-title">Solar System</h1>
    <article class="museum-label">Museum exhibit</article>
    <div class="photo-strip">
        <div class="photo">Mountain photo</div>
        <div class="photo">Lake photo</div>
    </div>
    <article class="recipe-card">
        <h2>Recipe details</h2>
        <p>Fresh ingredients, simple steps.</p>
    </article>
    <article class="moon-card">Europa</article>
    <article class="moon-card">Titan</article>
</main>`;
}

function updateHtmlViewer() {
        htmlViewer.textContent = `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>CSS lesson preview</title>
</head>
<body>
${getCssPreviewMarkup().split('\n').map(line => `  ${line}`).join('\n')}
</body>
</html>`;
}

function updateLineNumbers() {
    lineNumbers.innerHTML = codeEditor.value.split('\n').map((_, index) => index + 1).join('<br>');
}

async function saveProgress() {
    const completedIndexes = completed
        .map((isDone, index) => isDone ? index : null)
        .filter(index => index !== null);
    const state = { version: curriculumVersion, completed: completedIndexes };

    localStorage.setItem('codeLabCompletion', JSON.stringify(state));

    try {
        await fetch('/api/progress', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json'
            },
            body: JSON.stringify(state)
        });
    } catch (error) {
        console.warn('Could not save progress to the account.', error);
    }
}

function renderNavigation() {
    let activeModule = '';
    lessonNav.innerHTML = lessons.map((lesson, index) => {
        const prerequisite = previousRequiredLesson(index);
        const locked = prerequisite !== undefined && !completed[prerequisite];
        const state = completed[index] ? '&#10003;' : index + 1;
        const heading = lesson.module === activeModule ? '' : `<div class="module-nav-heading">${lesson.module}${isOptionalLesson(index) ? ' (Optional)' : ''}</div>`;
        activeModule = lesson.module;
        return `${heading}<button class="lesson-item ${index === currentIndex ? 'is-active' : ''} ${completed[index] ? 'is-complete' : ''} ${locked ? 'is-locked' : ''}" data-lesson="${index}" type="button" ${locked ? 'disabled' : ''}><span class="lesson-state">${state}</span><span>${lesson.title}</span>${index === currentIndex ? '<span class="lesson-arrow">&#8250;</span>' : locked ? '<span class="lesson-lock">&#8226;</span>' : ''}</button>`;
    }).join('');
    lessonNav.querySelectorAll('[data-lesson]').forEach(button => button.addEventListener('click', () => selectLesson(Number(button.dataset.lesson))));
}

function renderLesson() {
    const lesson = lessons[currentIndex];
    currentCode = lesson.code;
    codeEditor.value = currentCode;
    htmlFileTab.hidden = lesson.phase !== 'CSS';
    cssFileTab.classList.toggle('single-file-tab', lesson.phase !== 'CSS');
    showProjectFile(false);
    const moduleNumber = moduleNames.indexOf(lesson.module) + 1;
    moduleLabel.textContent = `Module ${String(moduleNumber).padStart(2, '0')} / ${String(moduleNames.length).padStart(2, '0')}`;
    fileName.textContent = lesson.file;
    languageLabel.textContent = lesson.phase;
    taskNumber.textContent = String(currentIndex + 1).padStart(2, '0');
    taskType.textContent = `${lesson.phase} TASK`;
    taskTitle.textContent = lesson.title;
    taskDescription.textContent = lesson.description;
    taskSections.replaceChildren(...(lesson.sections || []).map(section => {
        const block = document.createElement('section');
        block.className = 'lesson-section';
        const heading = document.createElement('h3');
        heading.textContent = section.heading;
        const body = document.createElement('p');
        body.textContent = section.body;
        block.append(heading, body);
        return block;
    }));
    taskExample.textContent = lesson.example;
    taskReferenceBlock.hidden = !lesson.reference;
    taskReference.textContent = lesson.reference || '';
    runLabel.textContent = lesson.phase === 'JavaScript' ? 'Run code' : 'Check task';
    nextButton.hidden = !completed[currentIndex] || nextLesson(currentIndex) === -1;
    const percent = Math.round((requiredLessonIndexes.filter(index => completed[index]).length / requiredLessonIndexes.length) * 100);
    progressText.textContent = `${percent}%`;
    progressBar.style.width = `${percent}%`;
    updateLineNumbers();
    renderPreview();
    renderNavigation();
    clearOutput();
}

function selectLesson(index) {
    const prerequisite = previousRequiredLesson(index);
    if (prerequisite !== undefined && !completed[prerequisite]) return;
    currentIndex = index;
    renderLesson();
}

function showOutput(message, type = 'success') {
    outputScreen.innerHTML = `<span class="output-caret">&gt;</span><span class="console-line ${type === 'error' ? 'console-error' : 'console-success'}">${message}</span>`;
}

function clearOutput() {
    outputScreen.innerHTML = '<span class="output-caret">&gt;</span><span class="muted-output">Complete the task, then run your code.</span>';
}

function renderPreview() {
    const lesson = lessons[currentIndex];
    const code = codeEditor.value.replace(/<\/script/gi, '<\\/script');
    const previewStyle = '<style>html,body{overflow:hidden}body{margin:0;padding:24px;color:#12243a;background:#f4f7fa;font:14px Arial,sans-serif}h1{margin:0 0 10px;font-size:25px}p{line-height:1.5}button{padding:8px 12px;border:0;color:white;background:#285d8c;border-radius:4px}</style>';
    if (lesson.phase === 'HTML') {
        previewFrame.srcdoc = `${code}<style>html,body{overflow:hidden}</style>`;
    } else if (lesson.phase === 'CSS') {
        previewFrame.srcdoc = `${previewStyle}<style>${code}</style>${getCssPreviewMarkup()}`;
        updateHtmlViewer();
    } else {
        const previewContent = lesson.id === 'js-render-list'
            ? '<h1>Topic list</h1><ul id="topicList"></ul>'
            : lesson.id === 'js-form'
                ? '<h1>Join the newsletter</h1><form id="signupForm"><label for="email">Email</label><input id="email" name="email" type="email"><button type="submit">Sign up</button></form><p id="formMessage"></p>'
                : '<h1>My website</h1><p id="previewMessage">JavaScript is ready.</p><button id="countButton">Clicks: 0</button>';
        previewFrame.srcdoc = `${previewStyle}<main>${previewContent}</main><script>${code}</script>`;
    }
}

function runCode() {
    const lesson = lessons[currentIndex];
    if (!lesson.check(codeEditor.value)) {
        if (lesson.id === 'js-clicker' && /button\s*\.\s*textContext\s*=/.test(codeEditor.value)) {
            showOutput('Your click handler and clicks += 1 are on the right track. The property is misspelled: use button.textContent (capital C), not textContext, to update the visible button label.', 'error');
        } else if (lesson.id === 'js-clicker') {
            showOutput('Check that the click handler adds 1 to clicks and then assigns the updated count to button.textContent.', 'error');
        } else {
            showOutput('Not quite. Follow the example and try again.', 'error');
        }
        nextButton.hidden = true;
        return;
    }
    if (lesson.phase === 'JavaScript') {
        if (lesson.id === 'js-clicker') {
            try {
                Function(codeEditor.value);
                showOutput('Passed! Your interactive project is ready to try in the preview.');
            } catch (error) {
                showOutput(`${error.name}: ${error.message}`, 'error');
                return;
            }
        } else if (lesson.id === 'js-render-list' || lesson.id === 'js-form') {
            try {
                Function(codeEditor.value);
                showOutput('Passed! Try the interaction in the live preview.');
            } catch (error) {
                showOutput(`${error.name}: ${error.message}`, 'error');
                return;
            }
        } else {
            const messages = [];
            try {
                Function('console', codeEditor.value)({ log: (...values) => messages.push(values.join(' ')) });
                showOutput(`Passed! ${messages.join(' ') || 'Your code ran successfully.'}`);
            } catch (error) {
                showOutput(`${error.name}: ${error.message}`, 'error');
                return;
            }
        }
    } else {
        showOutput(`Passed! ${lesson.phase} task complete.`);
    }
    completed[currentIndex] = true;
    saveProgress();
    renderNavigation();
    nextButton.hidden = nextLesson(currentIndex) === -1;
}

codeEditor.addEventListener('input', () => {
    updateLineNumbers();
    renderPreview();
});
codeEditor.addEventListener('paste', event => event.preventDefault());
codeEditor.addEventListener('drop', event => event.preventDefault());
codeEditor.addEventListener('keydown', event => {
    if (((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'v') || (event.shiftKey && event.key === 'Insert')) {
        event.preventDefault();
        return;
    }
    if (event.key === 'Tab') {
        event.preventDefault();
        const start = codeEditor.selectionStart;
        codeEditor.setRangeText('  ', start, codeEditor.selectionEnd, 'end');
        codeEditor.dispatchEvent(new Event('input', { bubbles: true }));
        return;
    }
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        runCode();
        return;
    }

    if (event.ctrlKey || event.metaKey || event.altKey) return;

    const pairs = {
        '(': ')',
        '[': ']',
        '{': '}',
        "'": "'",
        '"': '"',
        '`': '`'
    };
    if (lessons[currentIndex].phase === 'HTML') pairs['<'] = '>';

    const start = codeEditor.selectionStart;
    const end = codeEditor.selectionEnd;
    const value = codeEditor.value;
    const selectedText = value.slice(start, end);

    if (pairs[event.key]) {
        event.preventDefault();
        const closing = pairs[event.key];
        codeEditor.setRangeText(`${event.key}${selectedText}${closing}`, start, end, 'select');
        codeEditor.setSelectionRange(start + 1, start + 1 + selectedText.length);
        codeEditor.dispatchEvent(new Event('input', { bubbles: true }));
        return;
    }

    if (Object.values(pairs).includes(event.key) && start === end && value[start] === event.key) {
        event.preventDefault();
        codeEditor.setSelectionRange(start + 1, start + 1);
        return;
    }

    if (event.key === 'Backspace' && start === end && start > 0) {
        const opening = value[start - 1];
        if (pairs[opening] === value[start]) {
            event.preventDefault();
            codeEditor.setRangeText('', start - 1, start + 1, 'start');
            codeEditor.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }
});
runButton.addEventListener('click', runCode);
nextButton.addEventListener('click', () => selectLesson(nextLesson(currentIndex)));
clearButton.addEventListener('click', clearOutput);
resetButton.addEventListener('click', () => { codeEditor.value = currentCode; updateLineNumbers(); renderPreview(); clearOutput(); });
progressResetButton.addEventListener('click', async () => {
    if (!window.confirm('Reset all course progress? This cannot be undone.')) return;
    completed = lessons.map(() => false);
    localStorage.removeItem('codeLabCompletion');

    try {
        await fetch('/api/progress', { method: 'DELETE' });
    } catch (error) {
        console.warn('Could not reset account progress.', error);
    }

    currentIndex = requiredLessonIndexes[0];
    renderLesson();
});
cssFileTab.addEventListener('click', () => showProjectFile(false));
htmlFileTab.addEventListener('click', () => showProjectFile(true));

loadAccountProgress();
