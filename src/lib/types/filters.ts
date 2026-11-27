import type {
	Gender,
	Product,
	ProductVariant,
	ProductImagePoolItem,
	ProductBrandSummary,
	ProductCategorySummary,
	ProductSubcategorySummary,
	ProductAttributeWithDetails,
} from './product';

export type SortOption =
	| 'relevancia'
	| 'precio-asc'
	| 'precio-desc'
	| 'nombre-asc'
	| 'nombre-desc'
	| 'recientes';

export interface CatalogFilters {
	query           : string;
	categorySlug    : string | null;
	subcategorySlug : string | null;
	genders         : Gender[];
	brandSlugs      : string[];
	colorFamilies   : string[];
	sizes           : string[];
	priceMin        : number | null;
	priceMax        : number | null;
	attributes      : Record<string, string[]>;
	onlyOnSale      : boolean;
	onlyInStock     : boolean;
	sort            : SortOption;
	page            : number;
	pageSize        : number;
}

export interface PaginatedProductsResponse {
	products   : ProductWithRelations[];
	totalCount : number;
	totalPages : number;
	page       : number;
	pageSize   : number;
}

export interface ProductWithRelations extends Product {
	brand       : ProductBrandSummary;
	subcategory : ProductSubcategorySummary | null;
	category    : ProductCategorySummary | null;
	variants    : ProductVariant[];
	images?     : ProductImagePoolItem[];
	attributes? : ProductAttributeWithDetails[];
}

export const DEFAULT_FILTERS: CatalogFilters = {
	query           : '',
	categorySlug    : null,
	subcategorySlug : null,
	genders         : [],
	brandSlugs      : [],
	colorFamilies   : [],
	sizes           : [],
	priceMin        : null,
	priceMax        : null,
	attributes      : {},
	onlyOnSale      : false,
	onlyInStock     : false,
	sort            : 'relevancia',
	page            : 1,
	pageSize        : 20,
};
