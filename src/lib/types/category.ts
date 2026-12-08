export interface Category {
	id       : string;
	name     : string;
	slug     : string;
	isActive : boolean;
	_count?  : {
		subcategories : number;
		products?     : number;
	};
}

export interface Subcategory {
	id         : string;
	categoryId : string;
	name       : string;
	slug       : string;
	sortOrder? : number;
	isActive   : boolean;
	_count?    : {
		products : number;
	};
}
