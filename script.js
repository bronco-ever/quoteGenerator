'use strict';

// GET ELEMENTS --------
const quoteContainer = document.getElementById('quote-container');
const quoteText = document.getElementById('quote');
const authorText = document.getElementById('author');
const twitterBtn = document.getElementById('twitter');
const newQuoteBtn = document.getElementById('new-quote');
const loader = document.getElementById('loader');
const prevBtn = document.getElementById('prev-quote');
const playPauseBtn = document.getElementById('play-pause');
const playPauseIcon = playPauseBtn ? playPauseBtn.querySelector('i') : null;

// GET QUOTES FROM API, HISTORY AND AUTOPLAY STATE --------

let apiQuotes = [];
let quoteHistory = [];
let historyPointer = -1;
let isAutoPlaying = true;
let quoteIntervalId = null;
const autoPlayInterval = 8000;

// SHOW LOADER & HIDE QUOTE --------
function loadingSpinner () {
  loader.hidden = false;
  // quoteContainer.hidden = true;
}

// HIDE LOADER & SHOW QUOTE --------
function completeSpinner () {
  // quoteContainer.hidden = false;
  loader.hidden = true;
}

// UPDATE PLAY/PAUSE BUTTON ICON & ARIA --------
function setPlayState() {
  if (!playPauseBtn || !playPauseIcon) return;

  if (isAutoPlaying) {
    playPauseIcon.classList.remove('fa-play');
    playPauseIcon.classList.add('fa-pause');
    playPauseBtn.setAttribute('aria-label', 'Pause Auto-Play Quotes');
  } else {
    playPauseIcon.classList.remove('fa-pause');
    playPauseIcon.classList.add('fa-play');
    playPauseBtn.setAttribute('aria-label', 'Play Auto-Play Quotes');
  }
}

// START AUTOPLAY --------
function startAutoPlay() {
  if (quoteIntervalId !== null) return;
  isAutoPlaying = true;
  setPlayState();

  quoteIntervalId = setInterval(() => {
    newQuote(true);
  }, autoPlayInterval);
}

// PAUSE AUTOPLAY --------
function pauseAutoPlay() {
  if (quoteIntervalId !== null) {
    clearInterval(quoteIntervalId);
    quoteIntervalId = null;
  }
  isAutoPlaying = false;
  setPlayState();
}

// TOGGLE PLAY/PAUSE --------
function togglePlayPause () {
  if (isAutoPlaying) {
    pauseAutoPlay();
  } else {
    startAutoPlay();
  }
}

// SHOW NEW QUOTE --------
function newQuote (pushToHistory = true) {
  if (!apiQuotes || apiQuotes.length ===0) return;

  loadingSpinner();

  quoteContainer.classList.remove('show');
  quoteContainer.classList.add('fade');

  setTimeout(() => {
    const quote = apiQuotes[Math.floor(Math.random() * apiQuotes.length)];

    if (pushToHistory) {
      quoteHistory.push(quote);
      historyPointer = quoteHistory.length - 1;
    }

    authorText.textContent = quote.author ? '~ ' + quote.author : '~ Unknown';

// Check quote length to determine styling
    if (quote.text.length > 120) {
      quoteText.classList.add('long-quote');
    } else {
      quoteText.classList.remove('long-quote');
    }

    quoteText.textContent = quote.text;
    completeSpinner();

    setTimeout(() => {
      quoteContainer.classList.remove('fade');
      quoteContainer.classList.add('show');
    }, 0);
  }, 1000);  
}

// SHOW PREVIOUS QUOTE --------
function showPreviousQuote () {
  if (historyPointer <= 0 || quoteHistory.length ===0) return;

  pauseAutoPlay();

  loadingSpinner();
  quoteContainer.classList.remove('show');
  quoteContainer.classList.add('fade');

  // Move back in history
  historyPointer--;
  const quote = quoteHistory[historyPointer];

  setTimeout(() => {
    authorText.textContent = quote.author ? '~ ' + quote.author : '~ Unknown';

    // Check quote length to determine styling
    if (quote.text.length > 120) {
      quoteText.classList.add('long-quote');
    } else {
      quoteText.classList.remove('long-quote');
    }

    quoteText.textContent = quote.text;
    completeSpinner();

    setTimeout(() => {
      quoteContainer.classList.remove('fade');
      quoteContainer.classList.add('show');
    }, 0);
  }, 1000);
}

async function getQuotes () {
  loadingSpinner();

  const apiUrl = 'https://jacintodesign.github.io/quotes-api/data/quotes.json';
  try {
    const response = await fetch(apiUrl);
    apiQuotes = await response.json();

    quoteHistory = [];
    historyPointer = -1;
    newQuote(true);

    startAutoPlay();
  } catch(error) {
    completeSpinner();
    alert('Sorry, something went wrong while fetching the quotes.');
  }
}

// TWEET QUOTE --------

function tweetQuote () {
  const twitterUrl = `https://twitter.com/intent/tweet?text=${quoteText.textContent} ~ ${authorText.textContent}`;
  window.open(twitterUrl, '_blank');
}

// EVENT LISTENERS --------
newQuoteBtn.addEventListener('click', () => newQuote(true));
twitterBtn.addEventListener('click', tweetQuote);

if (prevBtn) {
  prevBtn.addEventListener('click', showPreviousQuote);
}

if (playPauseBtn) {
  playPauseBtn.addEventListener('click', togglePlayPause);
}

// ON LOAD
getQuotes();