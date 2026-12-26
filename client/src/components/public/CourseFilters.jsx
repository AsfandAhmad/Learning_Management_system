import Input from '../ui/Input';
import Select from '../ui/Select';

const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];
const toOptions = (values) => values.map((value) => ({ value, label: value }));

export default function CourseFilters({ filters, categories, onChange }) {
  const fieldProps = (name) => ({
    value: filters[name],
    onChange: (event) => onChange(name, event.target.value),
    className: '',
  });

  return (
    <div
      role="search"
      data-tour="catalog-filters"
      className="glass mb-6 grid gap-4 rounded-xl p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-4"
    >
      <div className="sm:col-span-2">
        <Input label="Search" type="search" placeholder="Title, description or instructor" {...fieldProps('search')} />
      </div>
      <Select
        label="Category"
        placeholder="All categories"
        options={toOptions(categories)}
        {...fieldProps('category')}
      />
      <Select label="Level" placeholder="All levels" options={toOptions(LEVELS)} {...fieldProps('level')} />
    </div>
  );
}
