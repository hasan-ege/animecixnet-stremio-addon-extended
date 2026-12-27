#include <jni.h>
#include <string.h>

// node::Start(int, char**)
extern int _ZN4node5StartEiPPc(int argc, char **argv);

JNIEXPORT jint JNICALL
Java_dev_animecixyerel_NodeService_startNode(JNIEnv *env, jclass cls, jstring script) {
    // libuv, argv metinlerinin bellekte art arda durmasını ister
    static char args[4096] = "node\0--max-old-space-size=384";
    char *argv[] = {args, args + 5, args + 5 + strlen(args + 5) + 1, NULL};
    const char *path = (*env)->GetStringUTFChars(env, script, NULL);
    if (path == NULL || strlen(path) >= (size_t) (args + sizeof(args) - argv[2])) return -1;
    strcpy(argv[2], path);
    (*env)->ReleaseStringUTFChars(env, script, path);
    return _ZN4node5StartEiPPc(3, argv);
}
