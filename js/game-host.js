// GameLogic + GameHost: how the village's logic class is wired into React.
//
// The game code reads this.state straight after calling this.setState (for example: set the phase,
// then start whatever that phase needs). So GameLogic applies state changes immediately, the way
// the design ran, and GameHost (a plain React component) re-renders after each change.

class GameLogic {
  constructor(props) {
    this.props = props || {};
    this.state = {};
    this.__host = null;
  }

  // Merges the change into this.state now, then asks React to redraw. `done` runs after the redraw.
  setState(change, done) {
    var prev = this.state;
    var next = typeof change === "function" ? change(prev) : change;
    this.state = Object.assign({}, prev, next);
    if (this.__host) this.__host.redraw(done);
  }

  forceUpdate() {
    if (this.__host) this.__host.forceUpdate();
  }

  componentDidMount() {}
  componentDidUpdate() {}
  componentWillUnmount() {}
  renderVals() { return {}; }
}

// Renders one GameLogic subclass with a view function: props { logic: Class, view: fn(vals) }.
class GameHost extends React.Component {
  constructor(props) {
    super(props);
    this.state = { frame: 0 };
    this.logic = new props.logic(props.logicProps || {});
    this.logic.__host = this;
  }

  redraw(done) {
    this.setState(function (s) { return { frame: s.frame + 1 }; }, done);
  }

  componentDidMount() {
    this.logic.componentDidMount();
  }

  componentDidUpdate(prevProps) {
    this.logic.componentDidUpdate(prevProps.logicProps || {});
  }

  componentWillUnmount() {
    this.logic.componentWillUnmount();
    this.logic.__host = null;
  }

  render() {
    return this.props.view(this.logic.renderVals());
  }
}
