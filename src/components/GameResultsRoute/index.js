import {Link} from 'react-router-dom'

import Header from '../Header'

import './index.css'

const WON_IMG =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-congrats-trophy-img.png'
const CONGRATS_CARD_BG =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-congrats-card-bg.png'
const LOSE_IMG =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-lose-img.png'

const GameResultsRoute = props => {
  const {location} = props
  const state = location.state || {}

  const questions = state.questions || []
  const userAnswers = state.userAnswers || []
  const totalQuestions = state.totalQuestions || questions.length || 10

  const computedScore =
    typeof state.score === 'number'
      ? state.score
      : questions.reduce((acc, question) => {
          const record = userAnswers.find(
            item => item.questionId === question.id,
          )
          const correctOption = question.options.find(opt => opt.isCorrect)
          if (
            record &&
            record.isAttempted &&
            correctOption &&
            record.selectedOptionId === correctOption.id
          ) {
            return acc + 1
          }
          return acc
        }, 0)

  const percentage =
    totalQuestions > 0 ? Math.round((computedScore / totalQuestions) * 100) : 0
  const isWon = percentage >= 60

  const reportState = {
    questions,
    userAnswers,
    score: computedScore,
    totalQuestions,
  }

  return (
    <div className="results-route-container">
      <Header />
      <main className="results-main">
        <div
          className={`results-card ${
            isWon ? 'results-card-won' : 'results-card-lose'
          }`}
          style={
            isWon
              ? {
                  backgroundImage: `url(${CONGRATS_CARD_BG})`,
                }
              : undefined
          }
        >
          {isWon ? (
            <>
              <img src={WON_IMG} alt="won" className="result-hero-image" />
              <h1 className="result-heading result-heading-won">Congrats</h1>
              <h1 className="result-percentage-heading">
                {percentage}% Correctly Answered
              </h1>
              <p className="result-status-text">Quiz completed successfully</p>
            </>
          ) : (
            <>
              <img src={LOSE_IMG} alt="lose" className="result-hero-image" />
              <h1 className="result-heading result-heading-lose">You lose</h1>
              <h1 className="result-percentage-heading">
                {percentage}% Correctly Answered
              </h1>
            </>
          )}

          <p className="result-score-text">
            You attempted {computedScore} out of {totalQuestions} questions as
            correct
          </p>

          <div className="results-actions">
            <Link
              to={{
                pathname: '/game-report',
                state: reportState,
              }}
              className="result-action-link"
            >
              <button type="button" className="report-button">
                Report
              </button>
            </Link>
            <Link to="/quiz-game" className="result-action-link">
              <button type="button" className="play-again-button">
                Play Again
              </button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}

export default GameResultsRoute
