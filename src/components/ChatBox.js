import React, { useState, useEffect } from "react";
import Message from "./Message";
import { sendMessageToApi } from "../services/api";

const ChatBox = () => {
  const [messages, setMessages] = useState([]); // Messages actuels
  const [input, setInput] = useState(""); // Valeur du champ de texte
  const [chatHistory, setChatHistory] = useState([]); // Historique des discussions
  const [isHistoryVisible, setIsHistoryVisible] = useState(false); // Visibilité de l'historique
  const [searchTerm, setSearchTerm] = useState(""); // Terme de recherche
  const [selectedDiscussion, setSelectedDiscussion] = useState(null); // Discussion sélectionnée

  // Charger l'historique depuis localStorage au chargement du composant
  useEffect(() => {
    try {
      const storedHistory = JSON.parse(localStorage.getItem("chatHistory")) || [];
      setChatHistory(storedHistory);
    } catch (error) {
      console.error("Erreur lors du chargement de l'historique :", error);
      localStorage.removeItem("chatHistory"); // Nettoyer les données corrompues
      setChatHistory([]);
    }
  }, []);

  // Sauvegarder l'historique dans localStorage à chaque mise à jour
  useEffect(() => {
    localStorage.setItem("chatHistory", JSON.stringify(chatHistory));
  }, [chatHistory]);

  // Envoyer un message et interagir avec le backend
  const handleSendMessage = async () => {
    const userInput = input.trim();
    if (!userInput) return;

    // Ajouter le message de l'utilisateur
    const userMessage = { text: userInput, isUser: true, timestamp: new Date() };
    setMessages((prevMessages) => [...prevMessages, userMessage]);

    try {
      // Recevoir une réponse du bot via le backend
      const botResponseData = await sendMessageToApi(userInput);
      const botMessage = { text: botResponseData.response, isUser: false, timestamp: new Date() };

      // Ajouter la réponse du bot aux messages actuels
      setMessages((prevMessages) => [...prevMessages, botMessage]);

      // Si c'est la première interaction, ajouter une nouvelle discussion à l'historique
      if (messages.length === 0) {
        const title = `Rêve de ${userInput.split(" ").slice(0, 2).join(" ")}`;
        setChatHistory((prevHistory) => [
          ...prevHistory,
          { title, userMessage, botMessage },
        ]);
      }
    } catch (error) {
      console.error("Erreur lors de la communication avec le backend :", error);
    }

    // Réinitialiser le champ de texte
    setInput("");
  };

  // Filtrer l'historique en fonction du terme de recherche et trier par date
  const filteredHistory = chatHistory
    .filter(
      (chat) =>
        chat.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        chat.userMessage.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (chat.botMessage &&
          chat.botMessage.text.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => new Date(b.userMessage.timestamp) - new Date(a.userMessage.timestamp)) // Tri par date décroissante
    .slice(-10); // Limiter à 10 discussions

  // Sélectionner une discussion spécifique
  const selectDiscussion = (discussion) => {
    setSelectedDiscussion(discussion);
    setIsHistoryVisible(false); // Masquer l'historique après sélection
  };

  // Démarrer une nouvelle discussion
  const startNewDiscussion = () => {
    if (messages.length > 0) {
      const title = `Rêve de ${
        messages[0].text.split(" ").slice(0, 2).join(" ")
      }`;

      // Transférer les messages actuels à l'historique
      setChatHistory((prevHistory) => [
        ...prevHistory,
        { title, userMessage: messages[0], botMessage: messages[messages.length - 1] },
      ]);

      // Réinitialiser les messages actuels
      setMessages([]);
      setSelectedDiscussion(null); // Annuler toute discussion sélectionnée
    }
  };

  // Effacer l'historique
  const clearHistory = () => {
    setChatHistory([]);
    localStorage.removeItem("chatHistory"); // Supprimer les données de localStorage
  };

  // Exporter l'historique
  const exportHistory = () => {
    const dataStr =
      "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(chatHistory));
    const downloadAnchorNode = document.createElement("a");
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "chat_history.json");
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Afficher ou masquer l'historique
  const toggleHistory = () => {
    setIsHistoryVisible((prevState) => !prevState);
    setSelectedDiscussion(null); // Réinitialiser la discussion sélectionnée
  };

  return (
    <div className="chat-box-container">
      {/* Barre d'historique (à gauche) */}
      <div className="history-container">
        {/* Bouton pour afficher/masquer l'historique (symbole Unicode) */}
        <button onClick={toggleHistory} className="history-toggle-button">
          {isHistoryVisible ? "❌" : "👁️"} {/* Symboles Unicode */}
        </button>

        {/* Barre de recherche dans l'historique */}
        {isHistoryVisible && (
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Rechercher dans l'historique..."
            className="history-search"
          />
        )}

        {/* Liste des discussions */}
        {isHistoryVisible && (
          <div className="history-list-container">
            <h3>Histoire des Discussions</h3>
            <ul className="history-list">
              {filteredHistory.length > 0 ? (
                filteredHistory.map((discussion, index) => (
                  <li key={index} onClick={() => selectDiscussion(discussion)}>
                    <strong>{discussion.title}</strong> -{" "}
                    <small>{new Date(discussion.userMessage.timestamp).toLocaleString()}</small>
                  </li>
                ))
              ) : (
                <p>Aucune discussion disponible.</p>
              )}
            </ul>
          </div>
        )}

        {/* Boutons historique */}
        {isHistoryVisible && (
          <div className="history-buttons">
            <button onClick={clearHistory} className="history-clear-button">
              Effacer
            </button>
            <button onClick={exportHistory} className="history-export-button">
              Exporter
            </button>
            <button onClick={startNewDiscussion} className="history-new-discussion-button">
              Nouvelle Discussion
            </button>
          </div>
        )}
      </div>

      {/* Chatbot (à droite) */}
      <div className="chat-container">
        {/* Zone de dialogue */}
        <div className="dialogue-box" id="messages">
          {(selectedDiscussion
            ? [selectedDiscussion.userMessage, selectedDiscussion.botMessage]
            : messages
          ).map((msg, index) => (
            <div
              key={index}
              className={msg.isUser ? "user-message" : "bot-message"}
              style={{
                alignSelf: msg.isUser ? "flex-end" : "flex-start", // Alignement des messages
              }}
            >
              {msg.text}
            </div>
          ))}
        </div>

        {/* Entrée utilisateur */}
        <div className="user-input">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
            placeholder="Écrivez votre message..."
            disabled={!!selectedDiscussion} // Désactiver si une discussion est sélectionnée
          />
          <button onClick={handleSendMessage} disabled={!!selectedDiscussion}>
            Envoyer
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatBox;