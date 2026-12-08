import {Component} from 'react'
import Cookies from 'js-cookie'
import Loader from 'react-loader-spinner'

import Header from '../Header'

import './index.css'

const apiStatusConstants = {
  initial: 'INITIAL',
  inProgress: 'IN_PROGRESS',
  success: 'SUCCESS',
  failure: 'FAILURE',
}

const QUESTION_TIME_LIMIT = 15

const CHECK_CIRCLE_IMG =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-check-circle-img.png'
const CLOSE_CIRCLE_IMG =
  'https://assets.ccbp.in/frontend/react-js/quiz-game-close-circle-img.png'
const FAILURE_VIEW_IMG =
  'https://assets.ccbp.in/frontend/react-js/nxt-assess-failure-img.png'

class QuizGameRoute extends Component {
  state = {
    apiStatus: apiStatusConstants.initial,
    questionsList: [],
    currentQuestionIndex: 0,
    secondsLeft: QUESTION_TIME_LIMIT,
    selectedOptionId: '',
    userAnswers: [],
  }

  componentDidMount() {
    this.getQuestions()
  }

  componentWillUnmount() {
    this.clearTimer()
  }

  clearTimer = () => {
    if (this.timerId) {
      clearInterval(this.timerId)
      this.timerId = null
    }
  }

  startQuestionTimer = () => {
    this.clearTimer()
    this.setState({secondsLeft: QUESTION_TIME_LIMIT}, () => {
      this.timerId = setInterval(() => {
        const {secondsLeft} = this.state
        if (secondsLeft <= 1) {
          this.clearTimer()
          this.setState({secondsLeft: 0}, this.handleTimeExpired)
        } else {
          this.setState(prevState => ({secondsLeft: prevState.secondsLeft - 1}))
        }
      }, 1000)
    })
  }

  normalizeQuestions = rawQuestions =>
    rawQuestions.map(q => ({
      id: q.id,
      questionText: q.question_text,
      optionsType: q.options_type,
      options: q.options.map(opt => ({
        id: opt.id,
        text: opt.text,
        imageUrl: opt.image_url,
        isCorrect: opt.is_correct === 'true' || opt.is_correct === true,
      })),
    }))

  getQuestions = async () => {
    this.clearTimer()
    this.setState({apiStatus: apiStatusConstants.inProgress})

    const jwtToken = Cookies.get('jwt_token')
    const questionsApiUrl = 'https://apis.ccbp.in/assess/questions'
    const options = {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    }

    try {
      const response = await fetch(questionsApiUrl, options)
      if (response.ok) {
        const data = await response.json()
        const formattedQuestions = this.normalizeQuestions(data.questions || [])
        this.setState(
          {
            questionsList: formattedQuestions,
            apiStatus: apiStatusConstants.success,
            currentQuestionIndex: 0,
            selectedOptionId: '',
            userAnswers: [],
          },
          () => {
            if (formattedQuestions.length > 0) {
              this.startQuestionTimer()
            }
          },
        )
      } else {
        this.setState({apiStatus: apiStatusConstants.failure})
      }
    } catch (error) {
      this.setState({apiStatus: apiStatusConstants.failure})
    }
  }

  navigateToResults = updatedAnswers => {
    this.clearTimer()
    const {history} = this.props
    const {questionsList} = this.state

    let score = 0
    questionsList.forEach(question => {
      const answerRecord = updatedAnswers.find(
        item => item.questionId === question.id,
      )
      const correctOption = question.options.find(opt => opt.isCorrect)
      if (
        answerRecord &&
        answerRecord.isAttempted &&
        correctOption &&
        answerRecord.selectedOptionId === correctOption.id
      ) {
        score += 1
      }
    })

    history.replace('/game-results', {
      questions: questionsList,
      userAnswers: updatedAnswers,
      score,
      totalQuestions: questionsList.length,
    })
  }

  handleTimeExpired = () => {
    const {questionsList, currentQuestionIndex, userAnswers} = this.state
    const currentQuestion = questionsList[currentQuestionIndex]
    if (!currentQuestion) {
      return
    }

    const alreadyRecorded = userAnswers.some(
      item => item.questionId === currentQuestion.id,
    )
    const nextAnswers = alreadyRecorded
      ? userAnswers
      : [
          ...userAnswers,
          {
            questionId: currentQuestion.id,
            selectedOptionId: null,
            isAttempted: false,
          },
        ]

    const isLastQuestion = currentQuestionIndex === questionsList.length - 1
    if (isLastQuestion) {
      this.navigateToResults(nextAnswers)
    } else {
      this.setState(
        prevState => ({
          userAnswers: nextAnswers,
          currentQuestionIndex: prevState.currentQuestionIndex + 1,
          selectedOptionId: '',
        }),
        this.startQuestionTimer,
      )
    }
  }

  onSelectOption = optionId => {
    const {selectedOptionId, questionsList, currentQuestionIndex, userAnswers} =
      this.state

    if (selectedOptionId !== '') {
      return
    }

    this.clearTimer()
    const currentQuestion = questionsList[currentQuestionIndex]
    const filteredAnswers = userAnswers.filter(
      item => item.questionId !== currentQuestion.id,
    )
    const updatedAnswers = [
      ...filteredAnswers,
      {
        questionId: currentQuestion.id,
        selectedOptionId: optionId,
        isAttempted: true,
      },
    ]

    this.setState({
      selectedOptionId: optionId,
      userAnswers: updatedAnswers,
    })
  }

  onClickNextOrSubmit = () => {
    const {questionsList, currentQuestionIndex, userAnswers} = this.state
    const isLastQuestion = currentQuestionIndex === questionsList.length - 1

    if (isLastQuestion) {
      this.navigateToResults(userAnswers)
    } else {
      this.setState(
        prevState => ({
          currentQuestionIndex: prevState.currentQuestionIndex + 1,
          selectedOptionId: '',
        }),
        this.startQuestionTimer,
      )
    }
  }

  getOptionStyleClass = (option, baseLayoutClass = 'option-item') => {
    const {selectedOptionId} = this.state
    if (selectedOptionId === '') {
      return baseLayoutClass
    }

    const isSelected = option.id === selectedOptionId
    const isRightOption = option.isCorrect

    if (isRightOption) {
      return `${baseLayoutClass} option-correct`
    }
    if (isSelected && !isRightOption) {
      return `${baseLayoutClass} option-wrong`
    }
    return `${baseLayoutClass} option-dimmed`
  }

  renderStatusIcon = option => {
    const {selectedOptionId} = this.state
    if (selectedOptionId === '') {
      return null
    }

    const isSelected = option.id === selectedOptionId
    if (option.isCorrect) {
      return (
        <img
          src={CHECK_CIRCLE_IMG}
          alt="correct checked circle"
          className="status-icon"
        />
      )
    }
    if (isSelected && !option.isCorrect) {
      return (
        <img
          src={CLOSE_CIRCLE_IMG}
          alt="incorrect close circle"
          className="status-icon"
        />
      )
    }
    return null
  }

  renderDefaultOptions = options => (
    <ul className="default-options-list">
      {options.map(option => (
        <li
          key={option.id}
          className={this.getOptionStyleClass(
            option,
            'option-item flex center space between',
          )}
        >
          <button
            type="button"
            onClick={() => this.onSelectOption(option.id)}
            className="option-button"
          >
            {option.text}
          </button>
          {this.renderStatusIcon(option)}
        </li>
      ))}
    </ul>
  )

  renderImageOptions = options => (
    <ul className="image-options-grid">
      {options.map(option => (
        <li
          key={option.id}
          className={this.getOptionStyleClass(
            option,
            'option-item image-option-btn',
          )}
        >
          <button
            type="button"
            onClick={() => this.onSelectOption(option.id)}
            className="option-button"
          >
            <img
              src={option.imageUrl}
              alt={option.text}
              className="option-image"
            />
          </button>
          {this.renderStatusIcon(option)}
        </li>
      ))}
    </ul>
  )

  renderSingleSelectOptions = (options, questionId) => {
    const {selectedOptionId} = this.state
    return (
      <ul className="single-select-list">
        {options.map(option => {
          const inputId = `${questionId}-${option.id}`
          const isChecked = selectedOptionId === option.id
          return (
            <li key={option.id} className="single-select-item">
              <div
                className={this.getOptionStyleClass(
                  option,
                  'option-item flex start space between',
                )}
              >
                <input
                  id={inputId}
                  type="radio"
                  name={`radio-${questionId}`}
                  value={option.id}
                  checked={isChecked}
                  disabled={selectedOptionId !== ''}
                  onChange={() => this.onSelectOption(option.id)}
                  className="radio-input"
                />
                <label htmlFor={inputId} className="radio-label">
                  {option.text}
                </label>
                {this.renderStatusIcon(option)}
              </div>
            </li>
          )
        })}
      </ul>
    )
  }

  renderOptionsByType = question => {
    switch (question.optionsType) {
      case 'IMAGE':
        return this.renderImageOptions(question.options)
      case 'SINGLE SELECT':
      case 'SINGLE_SELECT':
        return this.renderSingleSelectOptions(question.options, question.id)
      case 'DEFAULT':
      default:
        return this.renderDefaultOptions(question.options)
    }
  }

  renderLoadingView = () => (
    <div className="loader-container" data-testid="loader">
      <Loader type="ThreeDots" color="#263868" height={50} width={50} />
    </div>
  )

  renderFailureView = () => (
    <div className="failure-view-container">
      <img
        src={FAILURE_VIEW_IMG}
        alt="failure view"
        className="failure-view-image"
      />
      <h1 className="failure-heading">Oops! Something went wrong</h1>
      <p className="failure-description">
        Our servers are busy please try again
      </p>
      <button
        type="button"
        className="retry-button"
        onClick={this.getQuestions}
      >
        Retry
      </button>
    </div>
  )

  renderQuizSuccessView = () => {
    const {questionsList, currentQuestionIndex, secondsLeft, selectedOptionId} =
      this.state

    if (questionsList.length === 0) {
      return this.renderFailureView()
    }

    const currentQuestion = questionsList[currentQuestionIndex]
    const isLastQuestion = currentQuestionIndex === questionsList.length - 1
    const isOptionSelected = selectedOptionId !== ''

    return (
      <div className="quiz-card">
        <div className="quiz-meta-header">
          <div className="question-counter-box">
            <p className="question-counter-label">Question</p>
            <p className="question-counter-value">
              {currentQuestionIndex + 1}/{questionsList.length}
            </p>
          </div>
          <div className="timer-badge">
            <p className="timer-value">{secondsLeft}</p>
          </div>
        </div>

        <p className="question-text">{currentQuestion.questionText}</p>

        <div className="options-section">
          {this.renderOptionsByType(currentQuestion)}
        </div>

        <div className="quiz-footer-actions">
          <button
            type="button"
            disabled={!isOptionSelected}
            onClick={this.onClickNextOrSubmit}
            className={`action-btn ${
              !isOptionSelected ? 'action-btn-disabled' : 'action-btn-active'
            }`}
          >
            {isLastQuestion ? 'Submit' : 'Next Question'}
          </button>
        </div>
      </div>
    )
  }

  renderContent = () => {
    const {apiStatus} = this.state
    switch (apiStatus) {
      case apiStatusConstants.inProgress:
        return this.renderLoadingView()
      case apiStatusConstants.success:
        return this.renderQuizSuccessView()
      case apiStatusConstants.failure:
        return this.renderFailureView()
      default:
        return null
    }
  }

  render() {
    return (
      <div className="quiz-game-route">
        <Header />
        <main className="quiz-game-main">{this.renderContent()}</main>
      </div>
    )
  }
}

export default QuizGameRoute