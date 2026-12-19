import React from 'react';

// Define the props for the SearchBar component
interface SearchBarProps {
    searchTerm: string;
    setSearchTerm: (term: string) => void;
    onSearch: () => void;
}

// Define the SearchBar component
const SearchBar: React.FC<SearchBarProps> = ({ searchTerm, setSearchTerm, onSearch }) => {
    return (
        <form className="flex items-center mb-4" onSubmit={event => { event.preventDefault(); onSearch(); }}>
            {/* Input field for search term */}
            <input
                type="search" aria-label="Search products"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for products..."
                className="flex-grow px-4 py-2 border rounded-l-md"
            />
            {/* Button to trigger search */}
            <button
                type="submit"
                className="bg-blue-500 text-white px-4 py-2 rounded-r-md"
            >
                Search
            </button>
        </form>
    );
};

export default SearchBar;
