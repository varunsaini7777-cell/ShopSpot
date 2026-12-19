import React, { useState } from 'react';
import ReactPaginate from 'react-paginate';
import ProductCard from '../components/ProductCard';
import { useAllProductsQuery } from '../redux/api/product.api';
import { Product } from '../types/api-types';

const ProductsPage: React.FC = () => {
    const [page, setPage] = useState(1);
    const limit = 8; // Number of items per page

    const { data, isLoading, isError } = useAllProductsQuery({ page, limit });

    const handlePageClick = (selectedItem: { selected: number }) => {
        setPage(selectedItem.selected + 1);
    };



    return (
        <div className="collection">
            <h1 >All Products</h1>
            <div >
                {isLoading ? (
                    <p className="text-center text-lg">Loading...</p>
                ) : isError ? (
                    <p className="text-center text-lg text-red-500">Error loading products.</p>
                ) : data?.products.length === 0 ? (
                    <p className="text-center text-lg">No products found.</p>
                ) : (
                    <>
                        <div className="shelf">
                            {data?.products.map((product: Product) => (
                                <ProductCard key={product._id} product={product} />
                            ))}
                        </div>
                        {data && data.totalPages > 1 && (
                            <div className="mt-8">
                                <ReactPaginate
                                    pageCount={data.totalPages}
                                    pageRangeDisplayed={2}
                                    marginPagesDisplayed={2}
                                    onPageChange={handlePageClick}
                                    containerClassName="flex justify-center space-x-2"
                                    pageClassName="px-3 py-1 border border-gray-300 rounded-lg"
                                    pageLinkClassName="block text-gray-700"
                                    previousClassName="px-3 py-1 border border-gray-300 rounded-lg"
                                    previousLinkClassName="block text-gray-700"
                                    nextClassName="px-3 py-1 border border-gray-300 rounded-lg"
                                    nextLinkClassName="block text-gray-700"
                                    breakClassName="px-3 py-1 border border-gray-300 rounded-lg"
                                    breakLinkClassName="block text-gray-700"
                                    activeClassName="bg-blue-500 text-white"
                                    disabledClassName="opacity-50 cursor-not-allowed"
                                />
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ProductsPage;
