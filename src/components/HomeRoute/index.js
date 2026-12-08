import {Link} from 'react-router-dom'

import Header from '../Header'

import './index.css'

const WARNING_ICON_URL =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-error-img.png'

const HomeRoute = () => (
  <div className="home-route-container">
    <Header />
    <div className="home-content-wrapper">
      <div className="home-card">
        <img
          src="https://assets.ccbp.in/frontend/react-js/quiz-game-start-the-quiz-img.png"
          alt="start quiz game"
          className="start-quiz-image"
        />
        <h1 className="home-heading">
          How Many Of These Questions Do You Actually Know?
        </h1>
        <p className="home-description">
          Test yourself with these easy quiz questions and answers
        </p>

        <Link to="/quiz-game" className="start-quiz-link">
          <button type="button" className="start-quiz-button">
            Start Quiz
          </button>
        </Link>

        <div className="warning-banner">
          <img
            src={WARNING_ICON_URL}
            alt="warning icon"
            className="warning-icon"
          />
          <p className="warning-text">
            All the progress will be lost, if you reload during the quiz
          </p>
        </div>
      </div>
    </div>
  </div>
)

export default HomeRoute
