import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { paths } from '@/routes/paths'
import { SearchField } from './SearchField'

/** Search box for the home page. Results open on the Discover page. */
export function HomeSearch() {
  const [title, setTitle] = useState('')
  const navigate = useNavigate()

  return (
    <SearchField
      value={title}
      onChange={setTitle}
      onSubmit={() => title.trim() && navigate(paths.search(title.trim()))}
    />
  )
}
