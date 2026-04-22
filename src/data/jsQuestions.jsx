export const WORDS = [
  {
    interview: "interview",
    topics: [
      {
        name: "JS",
        folders: [
          {
            name: "jsQuestions",
            questions: [
              {
                question: "Is it possible to reassign a const?",
                "my answer":
                  "No, you cannot reassign a const variable. But if it’s an object or an array, you can still change what’s inside it. const only protects the reference, not the actual data inside.",
                "clever answer":
                  "No, a variable declared with const cannot be reassigned. However, if const is used for an object or an array, its internal content can still be modified. const guarantees immutability of the reference, not of the underlying data.",
              },
              {
                question: "Are you familiar with the principles DRY, KISS, YAGNI, SOLID?",
                "my answer":
                  "these are common principles for writing clean code: <br> -  DRY (Don't Repeat Yourself) don’t repeat code, reuse logic. <br> - KISS (Keep It Simple, Stupid)keep things simple. <br> - YAGNI (You Aren't Gonna Need It) don’t build features until you need them. <br> -  SOLID is a set of five design principles for object-oriented programming <br> (...S → one responsibility per class <br> ...O → open for extension, closed for modification  <br> ...L → subclasses should work like base classes <br> ...I → use small, specific interfaces <br> ...D → depend on abstractions, not concrete code).",
                "clever answer":
                 "Yes, I am familiar with these principles. DRY (Don't Repeat Yourself) encourages reducing code duplication. KISS (Keep It Simple, Stupid) advocates for simplicity in design. YAGNI (You Aren't Gonna Need It) suggests implementing only what is necessary. SOLID is a set of five design principles for object-oriented programming.",
                
              },
              {
                question: "What is the difference between LocalStorage and SessionStorage?",
                "my answer":
                "LocalStorage vs SessionStorage:<br> LocalStorage stores data permanently until you delete it. It works across all tabs.<br> SessionStorage stores data only for one tab session and is cleared when the tab is closed. <br> Key difference: <br>LocalStorage is persistent and shared across tabs, <br> while SessionStorage is temporary and limited to one tab.",
                "clever answer":
                 "LocalStorage: Data persists without time limits. Accessible across all tabs of the same domain. Typical limit is 5–10 MB per domain. Removed only explicitly. <br> SessionStorage: Data exists only for the lifetime of a tab session. Accessible only within the same tab. Storage limit similar to LocalStorage. Cleared automatically when the tab is closed. Key differences:"
              },
              {
                question: "Events in JavaScript. Explain event propagation, bubbling, delegation, preventing, etc.?",
                "my answer":
                "Event propagation is how an event moves through the DOM.<br> ...Bubbling → event goes from the target up to parents<br> ...Capturing → event goes from top down to the target<br>Event delegation means using one handler on a parent to handle child events.<br> Prevent default:<br>...event.preventDefault() stops browser actions (like links or forms)<br>Stopping propagation:<br>...stopPropagation() → stops event from going up<br>...stopImmediatePropagation() → also stops other handlers on the same element",
                "clever answer":
                "Bubbling: the event starts at the target element and bubbles up to parent elements up to document.<br.Capturing: the event is handled from the top of the DOM tree down to the target element.<br>Event Delegation is a technique where a single event handler is attached to a parent element to handle events from its children. Useful for dynamic elements.<br>Preventing Default Behavior means stopping the browser’s default action.<br>event.preventDefault() prevents default actions such as link navigation or form submission. stopPropagation() vs stopImmediatePropagation():<br>stopPropagation(): stops the event from bubbling further, but allows other handlers on the same element. stopImmediatePropagation(): stops propagation and prevents other handlers on the same element.",
              },
            ],
          },
        ],
      },
      {
        name: "HTML",
        folders: [
          {
            name: "HTMLQuestions",
            questions: [
              {
                question:
                  "What is the difference between the b and strong tags?",
                "my answer":
                  "<b> makes text bold only for style. It has no special meaning., while the <strong> tag indicates that the text has strong importance or urgency.",
                "clever answer":
                  "<strong> also makes text bold, but it shows that the text is important. Search engines and screen readers understand this.",
              },
              {
                question:
                  " What is the purpose of the small, s, and mark tags?",
                "my answer":
                  " - <small> shows smaller text and is used for less important information <br> - <s> shows crossed-out text for something no longer valid <br> - <mark> highlights text to make it stand out",
                "clever answer":
                  "- <small> — renders smaller text and semantically indicates supplementary or secondary information (notes, disclaimers). <br> - <s> — displays text as struck through when it is no longer relevant but should remain visible. <br> - <mark> — highlights text with a background to emphasize important or matched content.",
              },
              {
                question:
                  "What are the sub and sup tags used for?",
                "my answer":
                "<sub> shows text below the line (subscript).<br><sup> shows text above the line (superscript).",
                "clever answer":
                 "<sub> — subscript text (below the baseline).<br><sup> — superscript text (above the baseline).",
              },
              {
                question:
                  " What is the samp tag?",
                "my answer":
                "The <samp> tag is used to show output from a computer program. <br>For example:<br>...error messages<br>...command results<br>...system output",
                "clever answer":
                "The <samp> tag is used to represent output from a computer program, such as error messages or returned results.",
              },
            ],
          },
        ],
      },
      {
        name: "CSS",
        folders: [
          {
            name: "CSSQuestions",
            questions: [
              {
                question: "What are CSS selectors? Give examples.",
                "my answer":
                  "CSS selectors are used to choose which HTML elements you want to style. Examples: h1 → selects all h1 elements.button → selects elements with class 'button' #header → selects one element with id 'header' You can also: select elements inside others (div p) select by attributes ([type='text']) use states like hover (a:hover) style parts of elements (p::first-line)",
                "clever answer":
                  "CSS selectors are patterns used to select and style specific HTML elements. Examples include: - Type selector (h1) selects all <h1> elements. - Class selector (.",
              },
              {
                question: "How can an element be hidden using CSS?",
                "my answer":
                  "You can hide an element in CSS in different ways: <br> - display: none → removes the element completely (no space) <br> -  visibility: hidden → hides it but keeps its space <br> -  opacity: 0 → makes it invisible but it still exists and can be clicked",
                "clever answer":
                  "An element can be hidden in CSS in several ways depending on the required behavior. <br> display: none — completely removes the element from the document flow. It does not occupy space. <br> visibility: hidden — hides the element visually but keeps its space in the layout. <br> opacity: 0 — makes the element fully transparent while keeping it in the layout and interactive.",
              },
               {
                question: "What ways are there to define a color?",
                "my answer":
                "CSS provides several ways to define colors. You can use basic color names like red or blue for simple cases. For more precise control, you can use HEX values or RGB, where you define the amount of red, green, and blue. If you need transparency, you can use RGBA or HSLA. Another option is HSL, which defines color based on hue, saturation, and lightness.",
                "clever answer":
                "",
              },
               {
                question: "What is z-index? Does every element have it?",
                "my answer":
                "z-index is a CSS property that controls which element is on top.<br> Elements with higher z-index appear above others.<br>It only works on positioned elements (relative, absolute, fixed, sticky).<br>If z-index is auto, the order depends on the HTML structure.",
                "clever answer":
                "z-index is a CSS property that controls the stacking order of elements along the Z-axis. Higher values appear on top.<br>Key points:<br>Works only on positioned elements with position set to relative, absolute, fixed, or sticky.<br>Default value is auto, stacking is then based on DOM order.<br>Can be negative to place elements behind others",
              },
            ],
          },
        ],
      },
      {
        name: "React",
        folders: [
          {
            name: "ReactQuestions",
            questions: [
              {
                question: "What are the key advantages of using React?",
                "my answer":
                  "React helps you build fast, scalable, and maintainable apps. <br> - It is fast because of the Virtual DOM <br> - It uses reusable components <br> - Data flows in one direction, so it’s easier to debug   <br> - It has a large community with many tools and libraries.<br> - You can build mobile apps using React Native, <br> - JSX makes the code easier to read,<br> - Hooks simplify state management <br> - It also supports SEO with Next.js <br> - It is flexible and easy to integrate",
                "clever answer":
                  "Key advantages of using ReactPerformance: <br> Virtual DOM reduces direct DOM operations. <br> Component-based: Reusable components simplify maintenance. <br> way data flow: Predictable data flow eases debugging. <br> Large community: Rich ecosystem of libraries and tools.<br> Mobile compatibility: React Native enables cross-platform apps. <br> JSX: Combines JavaScript and HTML for clarity. <br> Hooks support: Simplified state and lifecycle handling. <br> SEO-friendly: Server-side rendering with Next.js. <br> Flexibility: Easy integration into existing projects. <br> React DevTools: Efficient debugging of components and state.",
              },
              {
                question: "What is the difference between an element and a component?",
                "my answer":
                  "In React, an element is a simple object that describes what should appear on the screen. It is immutable. <br>A component is a function or class that returns elements. It is reusable and can have logic and state. <br> Elements are the building blocks of components. Components can be made of many elements. <br>In short: an element is the result, and a component is the blueprint that creates it.",
                "clever answer":
                  "In React, an element is a plain object that describes what should appear on the screen. A component is a reusable piece of code that returns a React element. Components can be defined as functions or classes and can take props as input.",
              },
               {
                question: "How to create components in React?",
                "my answer":
                "In React, you can create components in two ways:<br>Functional components → simple functions that return UI<br>Class components → classes with a render method<br><br>Today, developers mostly use functional components because they are simpler and work well with hooks.<br><br>👉 In short: use functions to create components in modern React.",
                "clever answer":
                "In React, components can be created in two ways:<br>Functional component: A function that returns React elements.<br>Class component: A class extending React.Component with a render method.<br>Differences:<br>Functional components are simpler and preferred.<br>Class components are mostly legacy.<br>Note: Modern React favors functional components with hooks.",
              },
               {
                question: " What is state in React?",
                "my answer":
                "State in React is data that can change over time and affects what you see on the screen.<br>It is used to make components dynamic and interactive.<br><br>State belongs to one component and cannot be shared directly with others.<br>It is updated using useState in functional components or setState in class components.<br><br>In short: state is local and changeable, while props are external and cannot be changed.",
                "clever answer":
                "State in React is an object used to store data that changes over time and affects component rendering. It enables components to be dynamic and reactive.<br>State characteristics:<br>Component-local: Available only within the owning component.<br>Asynchronous updates: State updates may be batched by React.<br>Initialization: Via useState or a class constructor.<br>In short:<br>State is local and mutable.<br>Props are external and immutable.",
              },
            ],
          },
        ],
      },
    ],
  },
];
