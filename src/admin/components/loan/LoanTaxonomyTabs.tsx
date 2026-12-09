import { Edit, Trash2, Image as ImageIcon } from 'lucide-react';
import type {
  LoanLookups,
  LoanTaxonomyItem,
  LoanTaxonomyType,
  LoanViewTab,
} from './types';

interface LoanTaxonomyTabsProps {
  activeTab: Exclude<LoanViewTab, 'loans'>;
  lookups: LoanLookups;
  onEdit: (type: LoanTaxonomyType, item: LoanTaxonomyItem) => void;
  onDelete: (type: LoanTaxonomyType, item: LoanTaxonomyItem) => void;
}

export default function LoanTaxonomyTabs({
  activeTab,
  lookups,
  onEdit,
  onDelete,
}: LoanTaxonomyTabsProps) {
  const { sectors, beneficiaries, mainBranches, subCategories, pdfTypes } = lookups;

  if (activeTab === 'sectors') {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-700 border-collapse">
            <thead>
              <tr>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 w-10">
                  Image
                </th>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                  Sector Name (English)
                </th>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                  Sector Name (Sinhala)
                </th>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                  Slug
                </th>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                  Linked Schemes
                </th>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sectors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-gray-400">
                    No loan sectors added yet.
                  </td>
                </tr>
              ) : (
                sectors.map((sec) => (
                  <tr key={sec.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-3 py-1.5 whitespace-nowrap">
                      {sec.imageUrl ? (
                        <img
                          src={sec.imageUrl}
                          alt=""
                          className="w-6 h-6 rounded object-cover border border-gray-200 shrink-0"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 shrink-0">
                          <ImageIcon size={12} />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-1.5 font-semibold text-gray-900 truncate">
                      {sec.nameEn}
                    </td>
                    <td className="px-3 py-1.5 text-gray-700 truncate">{sec.nameSi}</td>
                    <td className="px-3 py-1.5 text-[10px] text-gray-400 font-mono truncate">
                      {sec.slug}
                    </td>
                    <td className="px-3 py-1.5">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-800">
                        {sec._count?.loans || 0} schemes
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onEdit('sector', sec)}
                        className="p-1 hover:bg-emerald-50 text-emerald-700 rounded transition-colors cursor-pointer mr-1"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete('sector', sec)}
                        className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeTab === 'beneficiaries') {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-gray-700 border-collapse">
            <thead>
              <tr>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 w-10">
                  Image
                </th>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                  Beneficiary Name (English)
                </th>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                  Beneficiary Name (Sinhala)
                </th>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                  Slug
                </th>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                  Linked Schemes
                </th>
                <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {beneficiaries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-3 py-6 text-center text-gray-400">
                    No target beneficiaries added yet.
                  </td>
                </tr>
              ) : (
                beneficiaries.map((ben) => (
                  <tr key={ben.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-3 py-1.5 whitespace-nowrap">
                      {ben.imageUrl ? (
                        <img
                          src={ben.imageUrl}
                          alt=""
                          className="w-6 h-6 rounded object-cover border border-gray-200 shrink-0"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 shrink-0">
                          <ImageIcon size={12} />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-1.5 font-semibold text-gray-900 truncate">
                      {ben.nameEn}
                    </td>
                    <td className="px-3 py-1.5 text-gray-700 truncate">{ben.nameSi}</td>
                    <td className="px-3 py-1.5 text-[10px] text-gray-400 font-mono truncate">
                      {ben.slug}
                    </td>
                    <td className="px-3 py-1.5">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-emerald-50 text-emerald-800">
                        {ben._count?.loans || 0} schemes
                      </span>
                    </td>
                    <td className="px-3 py-1.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onEdit('beneficiary', ben)}
                        className="p-1 hover:bg-emerald-50 text-emerald-700 rounded transition-colors cursor-pointer mr-1"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete('beneficiary', ben)}
                        className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeTab === 'branches') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Main Branches Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
          <div className="p-3 bg-gray-50/80 border-b border-gray-200 flex items-center justify-between">
            <span className="font-bold text-xs text-gray-800">Main Branches</span>
            <span className="text-[10px] text-gray-400">{mainBranches.length} Total</span>
          </div>
          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left text-xs text-gray-700 border-collapse">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 w-10">
                    Image
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                    Name (EN / SI)
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                    Subs
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {mainBranches.map((branch) => (
                  <tr key={branch.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-3 py-1.5 whitespace-nowrap">
                      {branch.imageUrl ? (
                        <img
                          src={branch.imageUrl}
                          alt=""
                          className="w-6 h-6 rounded object-cover border border-gray-200 shrink-0"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 shrink-0">
                          <ImageIcon size={12} />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-1.5 whitespace-nowrap">
                      <div className="font-semibold text-gray-900 truncate text-xs">
                        {branch.nameEn}
                      </div>
                      <div className="text-[10px] text-gray-400 truncate">{branch.nameSi}</div>
                    </td>
                    <td className="px-3 py-1.5 whitespace-nowrap">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-gray-100 text-gray-700">
                        {branch.subCategories?.length || branch._count?.subCategories || 0}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => onEdit('branch', branch)}
                        className="p-1 hover:bg-emerald-50 text-emerald-700 rounded transition-colors cursor-pointer mr-1"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete('branch', branch)}
                        className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sub Categories Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
          <div className="p-3 bg-gray-50/80 border-b border-gray-200 flex items-center justify-between">
            <span className="font-bold text-xs text-gray-800">Sub Categories</span>
            <span className="text-[10px] text-gray-400">{subCategories.length} Total</span>
          </div>
          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left text-xs text-gray-700 border-collapse">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 w-10">
                    Image
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                    Sub Category
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                    Main Branch
                  </th>
                  <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {subCategories.map((sub) => (
                  <tr key={sub.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="px-3 py-1.5 whitespace-nowrap">
                      {sub.imageUrl ? (
                        <img
                          src={sub.imageUrl}
                          alt=""
                          className="w-6 h-6 rounded object-cover border border-gray-200 shrink-0"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 shrink-0">
                          <ImageIcon size={12} />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-1.5 whitespace-nowrap">
                      <div className="font-semibold text-gray-900 truncate text-xs">
                        {sub.nameEn}
                      </div>
                      <div className="text-[10px] text-gray-400 truncate">{sub.nameSi}</div>
                    </td>
                    <td className="px-3 py-1.5 whitespace-nowrap">
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-emerald-50 text-emerald-800">
                        {sub.mainBranch?.nameEn || 'Branch'}
                      </span>
                    </td>
                    <td className="px-3 py-1.5 whitespace-nowrap text-right">
                      <button
                        type="button"
                        onClick={() => onEdit('subCategory', sub)}
                        className="p-1 hover:bg-emerald-50 text-emerald-700 rounded transition-colors cursor-pointer mr-1"
                      >
                        <Edit size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete('subCategory', sub)}
                        className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-2xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-gray-700 border-collapse">
          <thead>
            <tr>
              <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 w-10">
                Image
              </th>
              <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                PDF Type Name (English)
              </th>
              <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                PDF Type Name (Sinhala)
              </th>
              <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                Slug
              </th>
              <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200">
                Attached Files
              </th>
              <th className="px-3 py-2 text-[11px] uppercase font-bold text-gray-500 whitespace-nowrap bg-gray-50/90 border-b border-gray-200 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pdfTypes.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-6 text-center text-gray-400">
                  No PDF types added yet (e.g. &quot;Application Form&quot;, &quot;Concession
                  Gazette&quot;, &quot;Guideline Booklet&quot;).
                </td>
              </tr>
            ) : (
              pdfTypes.map((pt) => (
                <tr key={pt.id} className="hover:bg-gray-50/60 transition-colors">
                  <td className="px-3 py-1.5 whitespace-nowrap">
                    {pt.imageUrl ? (
                      <img
                        src={pt.imageUrl}
                        alt=""
                        className="w-6 h-6 rounded object-cover border border-gray-200 shrink-0"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-400 shrink-0">
                        <ImageIcon size={12} />
                      </div>
                    )}
                  </td>
                  <td className="px-3 py-1.5 font-semibold text-gray-900 truncate">{pt.nameEn}</td>
                  <td className="px-3 py-1.5 text-gray-700 truncate">{pt.nameSi}</td>
                  <td className="px-3 py-1.5 text-[10px] text-gray-400 font-mono truncate">
                    {pt.slug}
                  </td>
                  <td className="px-3 py-1.5">
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-semibold bg-blue-50 text-blue-700">
                      {pt._count?.attachments || 0} files
                    </span>
                  </td>
                  <td className="px-3 py-1.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onEdit('pdfType', pt)}
                      className="p-1 hover:bg-emerald-50 text-emerald-700 rounded transition-colors cursor-pointer mr-1"
                    >
                      <Edit size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete('pdfType', pt)}
                      className="p-1 hover:bg-rose-50 text-rose-600 rounded transition-colors cursor-pointer"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
