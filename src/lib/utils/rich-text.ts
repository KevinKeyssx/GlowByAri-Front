import sanitizeHtml from 'sanitize-html';

const HTML_TAG_DETECT_REGEX = /<[a-z][\s\S]*>/i;
const SAFE_URL_REGEX        = /^(?:https?:\/\/|mailto:|\/(?!\/))/i;

const ALLOWED_TAGS: string[] = [
	'p',
	'br',
	'strong',
	'b',
	'em',
	'i',
	'u',
	's',
	'a',
	'ul',
	'ol',
	'li',
	'h2',
	'h3',
	'h4',
	'blockquote',
	'table',
	'thead',
	'tbody',
	'tfoot',
	'tr',
	'th',
	'td',
	'hr',
];

const escapeHtml = ( text: string ): string =>
	text
		.replace( /&/g, '&amp;' )
		.replace( /</g, '&lt;' )
		.replace( />/g, '&gt;' );

const sanitizeSpanAttr = ( rawValue: string | undefined ): string | undefined => {
	if ( !rawValue ) {
		return undefined;
	}

	const parsed: number = Number( rawValue );
	if ( Number.isInteger( parsed ) && parsed > 1 && parsed <= 20 ) {
		return String( parsed );
	}

	return undefined;
};

const transformTableCell = (
	tagName : string,
	attribs : sanitizeHtml.Attributes,
): sanitizeHtml.Tag => {
	const nextAttribs: sanitizeHtml.Attributes = {};
	const colspan: string | undefined          = sanitizeSpanAttr( attribs.colspan );
	const rowspan: string | undefined          = sanitizeSpanAttr( attribs.rowspan );

	if ( colspan ) {
		nextAttribs.colspan = colspan;
	}

	if ( rowspan ) {
		nextAttribs.rowspan = rowspan;
	}

	return {
		tagName,
		attribs : nextAttribs,
	};
};

export const stripHtmlTags = ( input: string | null | undefined ): string => {
	if ( !input ) {
		return '';
	}

	const withSpaces: string = input
		.replace( /<br\s*\/?>/gi, ' ' )
		.replace( /<\/(p|div|li|tr|td|th|h[1-6]|blockquote)>/gi, ' ' );

	return sanitizeHtml( withSpaces, {
		allowedTags       : [],
		allowedAttributes : {},
	})
		.replace( /\s+/g, ' ' )
		.trim();
};

export const sanitizeRichHtml = ( input: string | null | undefined ): string => {
	if ( !input ) {
		return '';
	}

	const trimmed: string = input.trim();
	if ( !trimmed ) {
		return '';
	}

	if ( !HTML_TAG_DETECT_REGEX.test( trimmed ) ) {
		return trimmed
			.split( /\n{2,}/ )
			.map( ( block: string ): string => `<p>${ escapeHtml( block.trim() ).replace( /\n/g, '<br />' ) }</p>` )
			.join( '' );
	}

	return sanitizeHtml( trimmed, {
		allowedTags            : ALLOWED_TAGS,
		allowedAttributes      : {
			a  : [ 'href', 'target', 'rel' ],
			th : [ 'colspan', 'rowspan' ],
			td : [ 'colspan', 'rowspan' ],
		},
		allowedSchemes         : [ 'http', 'https', 'mailto' ],
		allowProtocolRelative  : false,
		disallowedTagsMode     : 'discard',
		transformTags          : {
			a : ( tagName: string, attribs: sanitizeHtml.Attributes ): sanitizeHtml.Tag => {
				const rawHref: string = ( attribs.href ?? '' ).trim();
				if ( !rawHref || !SAFE_URL_REGEX.test( rawHref ) ) {
					return {
						tagName : 'span',
						attribs : {},
					};
				}

				return {
					tagName,
					attribs : {
						href   : rawHref,
						target : '_blank',
						rel    : 'noopener noreferrer',
					},
				};
			},
			th : transformTableCell,
			td : transformTableCell,
		},
	});
};