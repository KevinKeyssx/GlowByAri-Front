export type Gender = 'HOMBRE' | 'MUJER' | 'UNISEX';

export type ColorFamily =
	| 'BLACK'
	| 'WHITE'
	| 'GRAY'
	| 'BEIGE'
	| 'BROWN'
	| 'BLUE'
	| 'GREEN'
	| 'RED'
	| 'PINK'
	| 'PURPLE'
	| 'YELLOW'
	| 'ORANGE'
	| 'GOLD'
	| 'SILVER'
	| 'MULTICOLOR'
	| 'TRANSPARENT';

export interface ColorFamilyOption {
	value     : ColorFamily;
	label     : string;
	sampleHex : string;
}

export const COLOR_FAMILY_OPTIONS: ColorFamilyOption[] = [
	{ value: 'BLACK',       label: 'Negro',        sampleHex: '#18181B' },
	{ value: 'WHITE',       label: 'Blanco',       sampleHex: '#FAFAFA' },
	{ value: 'GRAY',        label: 'Gris',         sampleHex: '#71717A' },
	{ value: 'BEIGE',       label: 'Beige',        sampleHex: '#D6C7B2' },
	{ value: 'BROWN',       label: 'Marrón',       sampleHex: '#78350F' },
	{ value: 'BLUE',        label: 'Azul',         sampleHex: '#2563EB' },
	{ value: 'GREEN',       label: 'Verde',        sampleHex: '#16A34A' },
	{ value: 'RED',         label: 'Rojo',         sampleHex: '#DC2626' },
	{ value: 'PINK',        label: 'Rosado',       sampleHex: '#EC4899' },
	{ value: 'PURPLE',      label: 'Morado',       sampleHex: '#9333EA' },
	{ value: 'YELLOW',      label: 'Amarillo',     sampleHex: '#EAB308' },
	{ value: 'ORANGE',      label: 'Naranja',      sampleHex: '#F97316' },
	{ value: 'GOLD',        label: 'Dorado',       sampleHex: '#D4AF37' },
	{ value: 'SILVER',      label: 'Plateado',     sampleHex: '#CBD5E1' },
	{ value: 'MULTICOLOR',  label: 'Multicolor',   sampleHex: '#F472B6' },
	{ value: 'TRANSPARENT', label: 'Transparente', sampleHex: '#E4E4E7' },
];

export const COLOR_FAMILY_LABELS: Record<ColorFamily, string> = {
	BLACK       : 'Negro',
	WHITE       : 'Blanco',
	GRAY        : 'Gris',
	BEIGE       : 'Beige',
	BROWN       : 'Marrón',
	BLUE        : 'Azul',
	GREEN       : 'Verde',
	RED         : 'Rojo',
	PINK        : 'Rosado',
	PURPLE      : 'Morado',
	YELLOW      : 'Amarillo',
	ORANGE      : 'Naranja',
	GOLD        : 'Dorado',
	SILVER      : 'Plateado',
	MULTICOLOR  : 'Multicolor',
	TRANSPARENT : 'Transparente',
};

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

export interface VariantSizeSummary {
	id        : string;
	name      : string;
	sortOrder : number;
}

export interface VariantColorSummary {
	id          : string;
	name        : string;
	colorFamily : string;
	hex         : string;
}

export interface ProductVariant {
	id            : string;
	productId?    : string;
	sizeId?       : string;
	colorId?      : string;
	sku           : string;
	size          : VariantSizeSummary;
	color         : VariantColorSummary;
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
	id          : string;
	name        : string;
	colorFamily : string;
	hex         : string;
	count       : number;
}

export interface VariantSizeOption {
	id        : string;
	name      : string;
	sortOrder : number;
	count     : number;
}
