import {Switch, Route, Redirect} from 'react-router-dom'

import LoginRoute from './components/LoginRoute'
import HomeRoute from './components/HomeRoute'
import QuizGameRoute from './components/QuizGameRoute'
import GameResultsRoute from './components/GameResultsRoute'
import GameReportRoute from './components/GameReportRoute'
import NotFound from './components/NotFound'
import ProtectedRoute from './components/ProtectedRoute'

import './App.css'

const App = () => (
  <Switch>
    <Route exact path="/login" component={LoginRoute} />
    <ProtectedRoute exact path="/" component={HomeRoute} />
    <ProtectedRoute exact path="/quiz-game" component={QuizGameRoute} />
    <ProtectedRoute exact path="/game-results" component={GameResultsRoute} />
    <ProtectedRoute exact path="/game-report" component={GameReportRoute} />
    <Route path="/not-found" component={NotFound} />
    <Redirect to="/not-found" />
  </Switch>
)

export default App
