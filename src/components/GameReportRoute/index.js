import {Link} from 'react-router-dom'

import Header from '../Header'

import './index.css'

const CHECK_CIRCLE_IMG =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-check-circle-img.png'
const CLOSE_CIRCLE_IMG =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-close-circle-img.png'
const RIGHT_CHECK_IMG =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-right-check-img.png'
const WRONG_CHECK_IMG =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-wrong-check-img.png'
const UNANSWERED_IMG =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-un-answered-img.png'

const isSingleSelect = optionsType =>
  optionsType === 'SINGLE SELECT' || optionsType === 'SINGLE_SELECT'

const GameReportRoute = props => {
  const {location} = props
  const state = location.state || {}
  const questions = state.questions || []
  const userAnswers = state.userAnswers || []

  const getQuestionSummary = question => {
    const record = userAnswers.find(item => item.questionId === question.id)
    const correctOption = question.options.find(opt => opt.isCorrect)

    if (!record || !record.isAttempted || !record.selectedOptionId) {
      return {
        status: 'UNATTEMPTED',
        selectedOptionId: correctOption ? correctOption.id : null,
        isCorrect: false,
      }
    }

    const isCorrect =
      correctOption && record.selectedOptionId === correctOption.id

    return {
      status: isCorrect ? 'CORRECT' : 'WRONG',
      selectedOptionId: record.selectedOptionId,
      isCorrect,
    }
  }

  const attemptedCount = questions.filter(q => {
    const rec = userAnswers.find(item => item.questionId === q.id)
    return rec && rec.isAttempted
  }).length

  const unattemptedCount = questions.length - attemptedCount

  const correctCount = questions.filter(q => {
    const rec = userAnswers.find(item => item.questionId === q.id)
    const rightOpt = q.options.find(opt => opt.isCorrect)
    return (
      rec && rec.isAttempted && rightOpt && rec.selectedOptionId === rightOpt.id
    )
  }).length

  const wrongCount = attemptedCount - correctCount

  const renderOptionContent = (question, option, isSelectedInReport) => {
    if (isSingleSelect(question.optionsType)) {
      const inputId = `${question.id}-${option.id}`
      return (
        <>
          <input
            id={inputId}
            type="radio"
            checked={isSelectedInReport}
            readOnly
            className="report-radio-input"
          />
          <label htmlFor={inputId} className="report-option-text">
            {option.text}
          </label>
        </>
      )
    }

    if (question.optionsType === 'IMAGE') {
      return (
        <button type="button" className="option-button">
          <img
            src={option.imageUrl}
            alt={option.text}
            className="report-option-img"
          />
        </button>
      )
    }

    return (
      <button type="button" className="option-button">
        {option.text}
      </button>
    )
  }

  const renderOption = (question, option, selectedOptionId) => {
    const isRightOption = option.isCorrect
    const isSelectedInReport = option.id === selectedOptionId

    let itemClass = 'report-option-item'
    let iconSrc = null
    let iconAlt = ''

    if (isRightOption) {
      itemClass = 'report-option-item report-option-right'
      iconSrc = CHECK_CIRCLE_IMG
      iconAlt = 'correct checked circle'
    } else if (isSelectedInReport) {
      itemClass = 'report-option-item report-option-wrong'
      iconSrc = CLOSE_CIRCLE_IMG
      iconAlt = 'incorrect close circle'
    }

    return (
      <li key={option.id} className={itemClass}>
        {renderOptionContent(question, option, isSelectedInReport)}
        {iconSrc && (
          <img src={iconSrc} alt={iconAlt} className="report-status-icon" />
        )}
      </li>
    )
  }

  const renderEmptyState = () => (
    <div className="empty-report-card">
      <p className="empty-report-text">
        No quiz attempt data available yet. Start a quiz to view your detailed
        question report.
      </p>
      <Link to="/quiz-game" className="report-home-link">
        <button type="button" className="start-quiz-report-btn">
          Start Quiz
        </button>
      </Link>
    </div>
  )

  const renderQuestionsList = () => (
    <ul className="report-questions-list">
      {questions.map((question, index) => {
        const summary = getQuestionSummary(question)
        const isUnattempted = summary.status === 'UNATTEMPTED'

        return (
          <li key={question.id} className="report-question-card">
            <div className="report-q-top">
              <span className="report-q-number">Question {index + 1}</span>
              {isUnattempted && (
                <span className="unattempted-badge">Unattempted</span>
              )}
            </div>

            <p className="report-q-text">{question.questionText}</p>

            <ul className="report-options-list">
              {question.options.map(option =>
                renderOption(question, option, summary.selectedOptionId),
              )}
            </ul>
          </li>
        )
      })}
    </ul>
  )

  return (
    <div className="report-route-container">
      <Header />
      <main className="report-main">
        <div className="report-header-card">
          <h1 className="report-title">Quiz Report</h1>
          <div className="report-stats-row">
            <div className="stat-pill">
              <img
                src={RIGHT_CHECK_IMG}
                alt="correct answer icon"
                className="stat-icon"
              />
              <p className="stat-text">{correctCount} Correct answers</p>
            </div>
            <div className="stat-pill">
              <img
                src={WRONG_CHECK_IMG}
                alt="incorrect answer icon"
                className="stat-icon"
              />
              <p className="stat-text">{wrongCount} Incorrect answers</p>
            </div>
            <div className="stat-pill">
              <img
                src={UNANSWERED_IMG}
                alt="unattempted icon"
                className="stat-icon"
              />
              <p className="stat-text">{unattemptedCount} Unattempted</p>
            </div>
          </div>

          {questions.length > 0 && unattemptedCount === 0 && (
            <h1 className="all-attempted-heading">
              Attempted all the questions
            </h1>
          )}
        </div>

        {questions.length === 0 ? renderEmptyState() : renderQuestionsList()}
      </main>
    </div>
  )
}

export default GameReportRoute