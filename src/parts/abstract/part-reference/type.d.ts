declare interface IPartReference<TOwner>
 extends IPart<TOwner, null> {

 // Components.
 readonly model: string
 /** The part currently being referenced. */
 readonly subject: IPartAny
 /** Set's the part's RID to the given part's index in the allParts array. */
 readonly setSubject(PART_IN: IPartAny): void
}

declare type IPartReferenceAny =
 IPartReference<IPartAny>

declare const thisPartReference: IPartReferenceAny