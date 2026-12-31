import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import { setPrerenderPost, type DynamicPost } from './pages/BlogPages'

export function render(url: string, post?: DynamicPost | null) {
  setPrerenderPost(post ?? null)
  return renderToString(
    <MemoryRouter initialEntries={[url]}>
      <App />
    </MemoryRouter>,
  )
}
