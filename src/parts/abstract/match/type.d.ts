declare interface IMatch<TOwner, TArm>
 extends IPart<TOwner, TArm> {

 // Properties.
 /** Returns the subpart which is currently enabled.
  * 
  * When set, checks if the given arm is already set and, if not, sets the RID of the part to the offset of the given arm. Otherwise, does nothing. Throws an error if the given arm is not a subpart of this match. */
 readonly arm?: TArm
 /** A map storing the arm position offsets. */
 readonly offsets?: Map<TArm, bigint>

 // Components.
 /** Ensures the match's arm is the incoming arm. If `ARM_RID` is `null` and the incoming arm is not already the active arm, assigns `0n` as the new arm's RID. If `ARM_RID` is provided and the given arm is already the active arm, ensures that the arm has the given RID. If the given arm is not a subpart of the match, throws an error. Returns true if the RID of the match changed. */
 readonly setArm(ARM_IN: TArm, ARM_RID: bigint = null, SKIP_RUNTIME_STATE_DISTRIBUTION: boolean): boolean
}

declare type IMatchAny =
 IMatch<IPartAny, IMatchArm>

declare type IMatchArm =
 IPart<IMatchAny, IPartAny>

declare const thisMatch: IMatchAny

declare const ARMS: IMatchArm[]