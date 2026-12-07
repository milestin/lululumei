#import <AppKit/AppKit.h>

void keep_pet_visible_when_inactive(void *window) {
    NSWindow *pet = (__bridge NSWindow *)window;
    pet.hidesOnDeactivate = NO;
    pet.collectionBehavior = NSWindowCollectionBehaviorCanJoinAllSpaces |
        NSWindowCollectionBehaviorStationary | NSWindowCollectionBehaviorIgnoresCycle |
        NSWindowCollectionBehaviorFullScreenAuxiliary;
    // The runtime check avoids requiring the availability-check shim at link time.
#pragma clang diagnostic push
#pragma clang diagnostic ignored "-Wunguarded-availability-new"
    if ([NSProcessInfo.processInfo isOperatingSystemAtLeastVersion:(NSOperatingSystemVersion){13, 0, 0}]) {
        pet.collectionBehavior |= NSWindowCollectionBehaviorCanJoinAllApplications;
    }
#pragma clang diagnostic pop
}

void show_pet_without_focus(void *window) {
    NSWindow *pet = (__bridge NSWindow *)window;
    [pet orderFrontRegardless];
}
