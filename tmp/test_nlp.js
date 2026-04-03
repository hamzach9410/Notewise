const chrono = require('chrono-node');

const examples = [
  "Remind me in 3 weeks",
  "Remind me after 5 PM after 3 weeks",
  "Remind me on the second Tuesday of next month",
  "Remind me in 2 hours",
  "Remind me next Friday at 10am"
];

examples.forEach(ex => {
  const results = chrono.parse(ex);
  if (results.length > 0) {
    console.log(`Example: "${ex}"`);
    console.log(`Parsed Text: "${results[0].text}"`);
    console.log(`Result Date: ${results[0].start.date().toLocaleString()}`);
    console.log('---');
  } else {
    console.log(`Example: "${ex}" - No results found.`);
  }
});
