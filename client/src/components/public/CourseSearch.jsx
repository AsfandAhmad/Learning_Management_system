import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import Icon from '../ui/Icon';

/** Sends the visitor to the catalogue with the search filled in. */
export default function CourseSearch() {
  const navigate = useNavigate();
  const [text, setText] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    const search = text.trim();
    navigate(search ? `/courses?${new URLSearchParams({ search })}` : '/courses');
  };

  return (
    <form role="search" onSubmit={handleSubmit} data-tour="home-search">
      <label htmlFor="home-search" className="mb-2 block text-sm font-semibold text-text-dark">
        What do you want to learn?
      </label>
      <div className="neon-border flex items-center gap-2 rounded-xl bg-surface-input p-1.5 pl-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link">
        <Icon name="search" className="h-5 w-5 shrink-0 text-link" />
        <input
          id="home-search"
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Title or instructor"
          className="min-w-0 flex-1 bg-transparent py-2 text-text-dark placeholder-text-light outline-none"
        />
        <Button type="submit">Search</Button>
      </div>
    </form>
  );
}
