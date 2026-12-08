import {Component} from 'react'
import {Redirect} from 'react-router-dom'
import Cookies from 'js-cookie'

import './index.css'

class LoginRoute extends Component {
  state = {
    username: '',
    password: '',
    showPassword: false,
    errorMsg: '',
    showSubmitError: false,
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  onToggleShowPassword = () => {
    this.setState(prevState => ({showPassword: !prevState.showPassword}))
  }

  onSubmitSuccess = jwtToken => {
    const {history} = this.props
    Cookies.set('jwt_token', jwtToken, {expires: 30})
    history.replace('/')
  }

  onSubmitFailure = errorMsg => {
    this.setState({
      showSubmitError: true,
      errorMsg,
    })
  }

  onSubmitForm = async event => {
    event.preventDefault()
    const {username, password} = this.state
    const userDetails = {username, password}
    const loginApiUrl = 'https://apis.ccbp.in/login'
    const options = {
      method: 'POST',
      body: JSON.stringify(userDetails),
    }

    const response = await fetch(loginApiUrl, options)
    const data = await response.json()

    if (response.ok) {
      this.onSubmitSuccess(data.jwt_token)
    } else {
      this.onSubmitFailure(data.error_msg)
    }
  }

  render() {
    const jwtToken = Cookies.get('jwt_token')
    if (jwtToken !== undefined) {
      return <Redirect to="/" />
    }

    const {username, password, showPassword, errorMsg, showSubmitError} =
      this.state

    return (
      <div className="login-route-container">
        <form className="login-form-card" onSubmit={this.onSubmitForm}>
          <div className="login-logo-wrapper">
            <img
              src="https://assets.ccbp.in/frontend/react-js/quiz-game-logo-img.png"
              alt="login website logo"
              className="login-logo"
            />
          </div>

          <div className="input-group">
            <label htmlFor="username" className="input-label">
              USERNAME
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={this.onChangeUsername}
              className="input-field"
              placeholder="Enter username"
            />
          </div>

          <div className="input-group">
            <label htmlFor="password" className="input-label">
              PASSWORD
            </label>
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={this.onChangePassword}
              className="input-field"
              placeholder="Enter password"
            />
          </div>

          <div className="checkbox-row">
            <input
              id="showPassword"
              type="checkbox"
              checked={showPassword}
              onChange={this.onToggleShowPassword}
              className="checkbox-input"
            />
            <label htmlFor="showPassword" className="checkbox-label">
              Show Password
            </label>
          </div>

          <button type="submit" className="login-button">
            Login
          </button>

          {showSubmitError && <p className="error-message">{errorMsg}</p>}
        </form>
      </div>
    )
  }
}

export default LoginRoute
