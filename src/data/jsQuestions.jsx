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
              {
                question: "What is a closure in JavaScript and how does it work?",
                "my answer":
                "A closure is a function that remembers variables from its outer scope<br>It can use those variables even after the outer function is done<br><br>This happens because functions keep access to where they were created<br><br>👉 In short: a closure lets a function remember and use old data",
                "clever answer":
                "A closure is a function that remembers the scope where it was created<br>It can access variables from that scope even after the outer function has finished<br><br>Each function has access to its own variables and outer variables<br>An inner function keeps access to outer variables after execution<br><br>👉 In short: a closure lets a function “remember” data from its outer scope",
              },
              {
                question: "What are cookies and how do they work in JavaScript?",
                "my answer":
                "Cookies are small data stored in the browser to remember users and settings<br>They are sent with requests and can be accessed in JavaScript<br><br>You can read, write, and delete cookies using document.cookie<br><br>Cookies have size limits, can be temporary or permanent, and include security settings<br><br>👉 In short: cookies store small data to help websites remember information",
                "clever answer":
                "Cookies are small pieces of data stored in the browser to identify users and store information<br>They are sent with every request and can be accessed via document.cookie<br><br>You can read cookies using document.cookie<br>You can write cookies by setting document.cookie with parameters<br>You can delete cookies by setting an expired date in the past<br><br>Cookies are limited in size (~4KB), can be session or persistent, and are restricted by domain and path<br>They also support security flags like Secure, HttpOnly, and SameSite",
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
               {
                question:
                  "What global attributes exist in HTML?",
                "my answer":
                "Global attributes are HTML attributes that can be used on any element<br>They help identify elements, style them, and control behavior<br><br>Examples include id, class, style, title, lang, dir, tabindex, hidden, and data-* attributes<br>Event attributes like onclick and onmouseover are also global<br><br>👉 In short: global attributes work with any HTML element and help control its behavior and appearance",
                "clever answer":
                "Global attributes are attributes that can be applied to any HTML element. They provide common functionality across all elements. Examples include id, class, style, title, lang, dir, tabindex, hidden, data-* attributes, and event handler attributes like onclick and onmouseover."
              },
              {
                question:
                  "How are the class and id attributes used? What is the difference between classes and identifiers?",
                "my answer":
                "The id attribute is used for one unique element<br>The class attribute is used to group multiple elements<br><br>An id can be used only once on a page<br>A class can be used many times and an element can have multiple classes<br><br>👉 In short: id is unique, class is flexible and reusable",
                "clever answer":
                "The id attribute is a unique identifier for one element on a page<br>Only one element can have a specific id and it is used in CSS, JavaScript, and anchors<br><br>The class attribute is used to group elements with similar styles<br>Multiple elements can share the same class and one element can have multiple classes<br><br>👉 In short: id is unique, class is reusable",
              },
               {
                question:
                  "What is the purpose of the label tag?",
                "my answer":
                "The <label> tag describes a form input<br>It helps users understand what to enter and improves accessibility<br><br>Clicking the label focuses the input field<br>It can be linked with for/id or wrap the input<br><br>👉 In short: label connects text with form inputs for better usability",
                "clever answer":
                "The <label> tag connects text with a form input so users know what to enter<br>It improves accessibility and helps screen readers understand the field<br>Clicking the label focuses or activates the input<br><br>It can be used with for and id or by wrapping the input inside the label",
              },
               {
                question:
                  " What is the purpose of the alt attribute in HTML?",
                "my answer":
                "The alt attribute provides alternative text for an image<br>It is used when the image cannot be displayed<br>It also helps with accessibility for screen readers<br><br>👉 In short: alt text describes the image for users who cannot see it",
                "clever answer":
                "The alt attribute provides alternative text for an image<br>It is used when the image cannot be displayed<br>It also helps with accessibility for screen readers<br><br>👉 In short: alt text describes the image for users who cannot see it",
              },
              {
                question:
                  "What are data-* attributes and when should they be used?",
                "my answer":
                "data-* attributes store custom data in HTML elements<br>They are mainly used for JavaScript and do not affect styling<br><br>You can access them using element.dataset<br>They help pass data or settings to components<br><br>👉 In short: data-* lets you store extra data in HTML for JavaScript",
                "clever answer":
                "data-* attributes are custom HTML attributes used to store extra data in elements<br>They do not affect layout or styles<br><br>They are often used to pass data to JavaScript<br>You can access them using element.dataset<br>They are useful for storing configuration or state in components",
              },
              {
                question:
                  "How do you create a hyperlink in HTML?",
                "my answer":
                "You create a link using the <a> tag<br>The href attribute sets where the link goes<br>The target='_blank' attribute opens it in a new tab<br><br>👉 In short: use <a> with href to make links",
                "clever answer":
                "A hyperlink is created using the <a> tag<br>The href attribute defines the destination URL<br>The target='_blank' attribute opens the link in a new tab",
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
               {
                question: "What are the advantages and disadvantages of using CSS preprocessors?",
                "my answer":
                "CSS preprocessors make styling easier by adding features like variables, nesting, and reusable code<br>They help organize styles and reduce repetition<br><br>However, they require a build step, can make code more complex, and are harder to debug<br><br>👉 In short: they improve productivity but add extra complexity",
                "clever answer":
                "Advantages: variables for centralized control, nesting for clearer structure, mixins for reusable code, functions for calculations, modularity for splitting styles into files<br><br>Disadvantages: requires a build step (compiler), can create overly complex CSS with deep nesting, has a learning curve, and debugging can be harder without source maps",
              },
              {
                question: "Why do different heading levels exist if size can be set with CSS??",
                "my answer":
                "Headings are used to organize content, not just change size<br>They show the structure of a page<br>They help SEO and screen readers<br>CSS controls how they look, but headings define meaning<br><br>👉 In short: headings are for structure, CSS is for style",
                "clever answer":
                "Heading levels (<h1>–<h6>) are used for structure, not just size<br>They define the hierarchy of the document<br>They help search engines understand content (SEO)<br>They improve accessibility for screen readers<br>CSS is used for styling, while headings define meaning",
              },
              {
                question: "What positioning options are available in CSS?",
                "my answer":
                "CSS positioning controls where elements appear on the page<br>static is the default flow<br>relative moves from its normal position<br>absolute positions relative to a parent<br>fixed stays on the screen<br>sticky changes position on scroll<br><br>👉 In short: positioning controls layout and element placement",
                "clever answer":
                "CSS has several positioning types<br>static is the default normal flow<br>relative moves an element relative to its original position<br>absolute positions an element relative to the nearest positioned parent<br>fixed positions an element relative to the viewport<br>sticky switches between relative and fixed on scroll<br>inherit, initial, and unset control inheritance and reset behavior",
              },
              {
                question: "What is a CSS rule?",
                "my answer":
                "A CSS rule has a selector and a declaration block<br>The selector chooses HTML elements<br>The declaration block defines styles using properties and values<br><br>👉 In short: a CSS rule tells the browser how elements should look",
                "clever answer":
                "A CSS rule consists of a selector and a declaration block<br>The selector targets HTML elements<br>The declaration block contains properties and values that define styles<br><br>In the example p is the selector and color and font-size are the styles applied",
              },
              {
                question: "What are the ways to add CSS styles to a page?",
                "my answer":
                "There are three ways to add CSS to a page<br>Inline CSS is written directly in the element<br>Internal CSS is written inside the style tag in the head<br>External CSS is written in a separate file and linked to the page<br><br>👉 In short: CSS can be added inline, internally, or externally",
                "clever answer":
                "There are three ways to add CSS styles to a page<br>Inline CSS is written directly in the style attribute of an element<br>Internal CSS is written inside a style tag in the head section<br>External CSS is placed in a separate file and linked with a link tag",
              },
              {
                question: "What are vendor prefixes and why are they used?",
                "my answer":
                "Vendor prefixes are browser-specific additions to CSS properties<br>They were used for new or experimental CSS features<br>Different browsers needed different prefixes for support<br><br>Examples are -webkit-, -moz-, and -ms-<br><br>👉 In short: vendor prefixes helped CSS work across browsers before features became standard",
                "clever answer":
                "Vendor prefixes are special browser-specific prefixes added to CSS properties<br>They are used for experimental or non-standard features<br>They help ensure compatibility across different browsers<br><br>Common prefixes include -webkit-, -moz-, and -ms-<br>When a feature becomes standard, prefixes are usually no longer needed",
              },
              {
                question: "What are pseudo-elements and why are they used?",
                "my answer":
                "Pseudo-elements style parts of elements or add content without changing HTML<br>They are useful for decoration and small visual effects<br><br>Common examples are ::before, ::after, ::first-letter, and ::first-line<br><br>👉 In short: pseudo-elements help style element parts without extra markup",
                "clever answer":
                "Pseudo-elements let you style specific parts of an element or add decorative content without changing HTML<br>They are used for fine-grained styling and visual effects<br><br>Common pseudo-elements are ::before, ::after, ::first-letter, and ::first-line<br>::before adds content before an element<br>::after adds content after an element<br><br>👉 In short: pseudo-elements style parts of elements without extra HTML",
              },
               {
                question: "What is margin collapsing?",
                "my answer":
                "Margin collapsing happens when vertical margins merge together<br>The biggest margin wins instead of adding both margins<br><br>It usually happens between block elements<br>You can avoid it with padding, borders, or overflow<br><br>👉 In short: vertical margins can combine into one margin",
                "clever answer":
                "Margin collapsing is when vertical margins combine instead of adding together<br>It happens between adjacent block elements or between a parent and child<br>The final margin equals the largest margin, not the sum<br><br>For example, 20px and 10px margins become 20px, not 30px<br><br>You can prevent it using padding, borders, or overflow settings",
              },
              {
                question: "What is z-index? How is a stacking context formed?",
                "my answer":
                "z-index controls which element appears on top<br>It works with positioned elements<br>Higher values appear above lower ones<br><br>A stacking context is a separate layer for comparing z-index values<br>It can be created by position + z-index, opacity, transform, and similar properties<br><br>👉 In short: z-index controls overlap inside a stacking context",
                "clever answer":
                "z-index controls the stacking order of overlapping elements on the Z-axis<br>It works only on positioned elements (not static)<br>Higher z-index values appear on top within the same stacking context<br><br>A stacking context is an isolated layer where z-index values are compared<br>It is created by positioned elements with z-index, opacity less than 1, or properties like transform and filter<br><br>👉 In short: z-index controls overlap, stacking context defines comparison boundaries",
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
              {
                question: " What is the difference between state and props?",
                "my answer":
                "State stores internal data inside a component<br>Props pass data from parent to child<br><br>State can be changed<br>Props are read-only<br><br>State belongs to one component<br>Props are shared with children<br><br>State is created with useState or constructor<br>Props are given by the parent<br><br>👉 In short: state is local and changeable, props come from outside and cannot be changed.",
                "clever answer":
                "State stores internal component data<br>Props pass data from parent to child component<br><br>State can be changed inside the component<br>Props are read-only (immutable)<br><br>State is available only within one component<br>Props are accessible in child components<br><br>State is initialized using useState or a constructor<br>Props are defined by the parent component<br><br>State is used for dynamic data<br>Props are used for passing data<br><br>State is controlled by the component itself<br>Props are controlled by the parent component"
              },
            ],
          },
        ],
      },
    ],
  },
];
