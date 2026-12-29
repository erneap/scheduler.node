export interface IName {
    first: string;
    middle?: string;
    last: string;
}

export class Name implements IName {
    public first: string;
    public middle?: string;
    public last: string;

    constructor(name?: IName) {
        this.first = (name) ? name.first : "";
        this.middle = (name && name.middle) ? name.middle : undefined;
        this.last = (name) ? name.last : "";
    }

    /**
     * This function will provide the user's name in the form first middle and last.
     * @returns A string value for the user's name.
     */
    getFullName(): string {
        if (!this.middle) {
        return this.first + ' ' + this.last;
        }
        return this.first + ' ' + this.middle.substring(0,1) + '. '
        + this.last;
    }

    /**
     * This function will provide the user's name in the form first last.
     * @returns A string value for the user's name.
     */
    getFirstLast(): string {
        return this.first + ' ' + this.last;
    }

    /**
     * This function will provide the user's name in the form last, first.
     * @returns A string value for the user's name.
     */
    getLastFirst(): string {
        return this.last + ', ' + this.first;
    }

    compareTo(other?: Name) {
        if (other === undefined) return -1;
        if (this.last === other.last) {
            if (this.first === other.first) {
                if (this.middle === undefined && other.middle === undefined) {
                    return 0;
                } else if (this.middle === undefined) {
                    return 1;
                } else if (other.middle === undefined) {
                    return -1;
                } else {
                    return (this.middle < other.middle) ? -1 : 1;
                }
            }
            return (this.first < other.first) ? -1 : 1;
        }
        return (this.last < other.last) ? -1 : 1;
    }

    static fromJson(jsonString: string): Name {
        const raw = JSON.parse(jsonString);
        const newName = new Name();
        newName.first = raw.first;
        newName.last = raw.last;
        newName.middle = (raw.middle) ? raw.middle : undefined;
        return newName;
    }

}