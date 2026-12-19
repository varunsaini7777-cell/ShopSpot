import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCategoriesQuery, useSearchProductsQuery } from '../redux/api/product.api';
import ProductCard from '../components/ProductCard';

export default function SearchPage() {
  const [params] = useSearchParams();
  const search = params.get('query')?.trim() || '';
  return <Results key={search} search={search}/>;
}

function Results({search}: {search: string}) {
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('');
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  const [page, setPage] = useState(1);
  const invalid = !!max && Number(max) < Number(min);
  const {data: categories} = useCategoriesQuery('');
  const {currentData, isFetching, isError} = useSearchProductsQuery({
    page, search, category, sort, price: min || max ? (min || '0') + ',' + (max || Number.MAX_SAFE_INTEGER) : ''
  }, {skip:invalid});
  return <section className="collection results">
    <h1>{search ? 'Results for “' + search + '”' : 'Explore products'}</h1>
    <div className="filters" onChange={() => setPage(1)}>
      <select aria-label="Category" value={category} onChange={e=>setCategory(e.target.value)}>
        <option value="">All categories</option>
        {categories?.categories.map(c => <option key={c}>{c}</option>)}
      </select>
      <input type="number" min="0" placeholder="Min ₹" aria-label="Minimum price" value={min} onChange={e=>setMin(e.target.value)}/>
      <input type="number" min="0" placeholder="Max ₹" aria-label="Maximum price" value={max} onChange={e=>setMax(e.target.value)}/>
      <select aria-label="Sort by" value={sort} onChange={e=>setSort(e.target.value)}>
        <option value="">Relevance</option>
        <option value="asc">Price low to high</option>
        <option value="desc">Price high to low</option>
      </select>
      <button onClick={()=>{setCategory(''); setMin(''); setMax(''); setSort(''); setPage(1);}}>Clear filters</button>
    </div>
    {invalid || isFetching || isError || !currentData?.products.length ?
      <p className="empty">{invalid ? 'Check your price range.' : isFetching ? 'Searching...' : isError ? 'Search unavailable.' : 'No matches. Try a different search or clear your filters.'}</p>
      : <>
        <div className="shelf">{currentData.products.map(p=><ProductCard product={p} key={p._id}/>)}</div>
        {currentData.totalPage > 1 && <div className="cartLinks">
          <button disabled={page===1} onClick={()=>setPage(page-1)}>← Previous</button>
          {page} / {currentData.totalPage}
          <button disabled={page===currentData.totalPage} onClick={()=>setPage(page+1)}>Next →</button>
        </div>}
      </>}
  </section>;
}
