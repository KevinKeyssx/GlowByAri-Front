export type Gender = 'HOMBRE' | 'MUJER' | 'UNISEX';

export interface VariantImageResponse {
	id        : string;
	url       : string;
	altText   : string | null;
	position  : number;
	isPrimary : boolean;
}

export interface ProductImagePoolItem {
	id        : string;
	productId : string | null;
	url       : string;
	altText   : string | null;
	createdAt : string;
	updatedAt : string;
}

export type ProductImage = ProductImagePoolItem;

export interface Product {
	id                : string;
	subcategoryId?    : string;
	brandId?          : string;
	name              : string;
	slug              : string;
	description       : string;
	gender            : Gender;
	basePrice         : number;
	discountPrice     : number | null;
	minEffectivePrice : number;
	searchKeywords    : string[];
	isFeatured        : boolean;
	isActive          : boolean;
	createdAt         : string;
}

export interface ProductVariant {
	id            : string;
	productId?    : string;
	sku           : string;
	size          : string;
	sizeOrder     : number;
	colorName     : string;
	colorFamily   : string;
	colorHex      : string;
	stock         : number;
	price         : number | null;
	discountPrice : number | null;
	primaryImage  : VariantImageResponse | null;
	images        : VariantImageResponse[];
}

export interface ProductBrandSummary {
	id   : string;
	name : string;
	slug : string;
}

export interface ProductCategorySummary {
	id   : string;
	name : string;
	slug : string;
}

export interface ProductSubcategorySummary {
	id   : string;
	name : string;
	slug : string;
}

export interface ProductAttributeDefinitionSummary {
	id   : string;
	name : string;
	slug : string;
}

export interface ProductAttributeOptionSummary {
	id           : string;
	displayValue : string;
	filterSlug   : string;
}

export interface ProductAttributeWithDetails {
	definition : ProductAttributeDefinitionSummary | null;
	option     : ProductAttributeOptionSummary | null;
}

export interface VariantColorOption {
	colorFamily : string;
	colorName   : string;
	colorHex    : string;
	count       : number;
}

export interface VariantSizeOption {
	size      : string;
	sizeOrder : number;
	count     : number;
}
