// The first command of the README's bot, taken apart: the home page shows the code beside a chat that uses it.
export interface FirstCommand {
	code: string;
	name: string;
	variant: string;
	option: string;
	type: string;
	standard: string;
}

export function firstCommand(program: string): FirstCommand {
	const found = /@derive\(twitch\.Commands\)\nenum \w+ \{\n( {4}\/\/\/ .+\n {4}(\w+) \{ (\w+): (u64) = (\d+) \},\n)/.exec(program);
	if (!found) throw new Error("The README's bot no longer starts with a command of one number with a default, which the home page shows");
	const [head, , variant, option, type, standard] = found;
	return { code: `${head}}`, name: variant.replace(/(?<=.)([A-Z])/g, '_$1').toLowerCase(), variant, option, type, standard };
}
