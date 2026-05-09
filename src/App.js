// src/App.js
import React from 'react';
import Header from './components/Header';
import ChatBox from './components/ChatBox';
import './App.css';

const App = () => {
  return (
    <div className="App">
      <Header />
      <ChatBox />
    </div>
  );
};

export default App;
