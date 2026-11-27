export interface AttributeDefinition {
	id           : string;
	name         : string;
	slug         : string;
	isFilterable : boolean;
}

export interface AttributeOption {
	id           : string;
	attributeId  : string;
	displayValue : string;
	filterSlug   : string;
}

export interface AttributeOptionWithCount extends AttributeOption {
	_count? : {
		productAttributes : number;
	};
}

export interface AttributeDefinitionWithOptions extends AttributeDefinition {
	options : AttributeOptionWithCount[];
	_count? : {
		options : number;
	};
}

export interface ProductAttribute {
	productId         : string;
	attributeOptionId : string;
}
