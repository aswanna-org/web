import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
}) => {
  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  if (totalPages <= 0) return null;

  const startItem =
    totalItems !== undefined && pageSize !== undefined
      ? totalItems === 0
        ? 0
        : Math.min((currentPage - 1) * pageSize + 1, totalItems)
      : undefined;
  const endItem =
    totalItems !== undefined && pageSize !== undefined
      ? Math.min(currentPage * pageSize, totalItems)
      : undefined;

  const prevLabel = isSinhala ? 'පෙර පිටුව' : 'Previous';
  const nextLabel = isSinhala ? 'ඊළඟ පිටුව' : 'Next';

  return (
    <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
      <div className="flex justify-between flex-1 sm:hidden">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {prevLabel}
        </button>
        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="relative ml-3 inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {nextLabel}
        </button>
      </div>

      <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-gray-600">
            {totalItems !== undefined && startItem !== undefined && endItem !== undefined ? (
              isSinhala ? (
                <>
                  මුළු <span className="font-semibold text-gray-900">{totalItems}</span> අතරින්{' '}
                  <span className="font-semibold text-gray-900">{startItem}</span> සිට{' '}
                  <span className="font-semibold text-gray-900">{endItem}</span> දක්වා (පිටුව{' '}
                  <span className="font-semibold text-gray-900">{currentPage}</span> /{' '}
                  <span className="font-semibold text-gray-900">{totalPages}</span>)
                </>
              ) : (
                <>
                  Showing <span className="font-semibold text-gray-900">{startItem}</span> to{' '}
                  <span className="font-semibold text-gray-900">{endItem}</span> of{' '}
                  <span className="font-semibold text-gray-900">{totalItems}</span> entries (Page{' '}
                  <span className="font-semibold text-gray-900">{currentPage}</span> of{' '}
                  <span className="font-semibold text-gray-900">{totalPages}</span>)
                </>
              )
            ) : isSinhala ? (
              <>
                පිටුව <span className="font-semibold text-gray-900">{currentPage}</span> /{' '}
                <span className="font-semibold text-gray-900">{totalPages}</span>
              </>
            ) : (
              <>
                Showing page <span className="font-semibold text-gray-900">{currentPage}</span> of{' '}
                <span className="font-semibold text-gray-900">{totalPages}</span>
              </>
            )}
          </p>
        </div>

        <div>
          <nav
            className="relative z-0 inline-flex rounded-lg shadow-sm -space-x-px overflow-hidden"
            aria-label={isSinhala ? 'පිටු අංක' : 'Pagination'}
          >
            <button
              type="button"
              onClick={() => onPageChange(currentPage - 1)}
              disabled={currentPage <= 1}
              aria-label={prevLabel}
              className="relative inline-flex items-center px-3 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <span className="sr-only">{prevLabel}</span>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* Page Numbers */}
            {Array.from({ length: totalPages }, (_, idx) => {
              const pageNumber = idx + 1;
              if (
                pageNumber === 1 ||
                pageNumber === totalPages ||
                (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
              ) {
                const isCurrent = currentPage === pageNumber;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => onPageChange(pageNumber)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium cursor-pointer ${
                      isCurrent
                        ? 'z-10 bg-green-50 border-green-500 text-green-600'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              } else if (pageNumber === currentPage - 2 || pageNumber === currentPage + 2) {
                return (
                  <span
                    key={pageNumber}
                    aria-hidden="true"
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700"
                  >
                    ...
                  </span>
                );
              }
              return null;
            })}

            <button
              type="button"
              onClick={() => onPageChange(currentPage + 1)}
              disabled={currentPage >= totalPages}
              aria-label={nextLabel}
              className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="sr-only">{nextLabel}</span>
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Pagination;
