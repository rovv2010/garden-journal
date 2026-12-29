// What a brand new journal opens with. Change it to suit you, or empty it: {}.
// It is only used the first time the page opens in a browser.
window.journalStarter = {
  'projects/course': { title: 'Finish my course', order: 1, color: 1, pinned: true },
  'projects/portfolio': { title: 'Update my portfolio', order: 2, color: 4, pinned: true },
  'projects/client': { title: 'Client video and invoice', order: 3, color: 0, pinned: true },
  'projects/trip': { title: 'Plan a trip', order: 4, color: 0, pinned: false, tab: 'Trip' },
  'projects/replies': { title: 'Waiting on replies', order: 5, color: 2, pinned: false, kind: 'followup' },
  'tasks/s1': { project: 'course', group: '', text: 'Do the next lesson', done: false, order: 1 },
  'tasks/s2': { project: 'portfolio', group: '', text: 'Choose my best projects', done: false, order: 2 },
  'tasks/s3': { project: 'client', group: '', text: 'Edit the video', done: false, order: 3 },
  'tasks/s4': { project: 'client', group: '', text: 'Send the invoice', done: false, order: 4 },
  'tasks/s5': { project: 'trip', group: 'Before', text: 'Check my passport date', done: false, order: 5 },
  'tasks/s6': { project: 'trip', group: 'Packing', text: 'Write a packing list', done: false, order: 6 },
  'tasks/s7': { project: 'replies', group: '', text: 'Chase the refund', done: false, order: 7 }
};
