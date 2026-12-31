import groovy.json.JsonSlurper

plugins {
    alias(libs.plugins.android.library)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.maven.publish)
}

// One version for the site and every package: the one in the package.json at the root of the repository.
val packageJson = providers.fileContents(rootProject.layout.projectDirectory.file("../../package.json")).asText
val liteVersion = packageJson.map { (JsonSlurper().parseText(it) as Map<*, *>)["version"] as String }.get()

android {
    namespace = "liteds.logos"
    compileSdk = 36

    defaultConfig {
        minSdk = 23
    }

    // The logo data, written by `npm run native:build`.
    sourceSets["main"].kotlin.srcDir("src/generated/kotlin")

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }

    testOptions {
        unitTests.isIncludeAndroidResources = true
        unitTests.all {
            it.maxHeapSize = "2g"
            it.systemProperty("robolectric.graphicsMode", "NATIVE")
            // A folder for the images of every logo, for a visual check against the SVG files.
            System.getenv("LITEDS_RENDERS")?.let { dir -> it.systemProperty("liteds.renders", dir) }
        }
    }
}

kotlin {
    explicitApi()
    compilerOptions {
        jvmTarget = org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_11
    }
}

dependencies {
    api(libs.compose.foundation)

    testImplementation(libs.junit)
    testImplementation(libs.robolectric)
    testImplementation(libs.compose.ui.test.junit4)
    debugImplementation(libs.compose.ui.test.manifest)
}

mavenPublishing {
    publishToMavenCentral()
    // Only the release workflow has the key; local and test builds stay unsigned.
    if (providers.gradleProperty("signingInMemoryKey").isPresent) signAllPublications()

    coordinates("io.github.rahmanhp", "liteds-logos", liteVersion)

    pom {
        name = "Lite Logos for Android"
        description = "Brand logos for Jetpack Compose: 1,981 brands, 2,516 logos, icon and wordmark."
        url = "https://litelogos.vercel.app"
        inceptionYear = "2026"
        licenses {
            license {
                name = "Lite Logos License and Trademark Notice"
                url = "https://litelogos.vercel.app/legal/license"
                distribution = "repo"
            }
        }
        developers {
            developer {
                id = "rahmanhp"
                name = "Rahman HP"
                url = "https://github.com/rahmanhp"
            }
        }
        scm {
            url = "https://github.com/rahmanhp/litelogos"
            connection = "scm:git:https://github.com/rahmanhp/litelogos.git"
            developerConnection = "scm:git:https://github.com/rahmanhp/litelogos.git"
        }
        issueManagement {
            system = "GitHub"
            url = "https://github.com/rahmanhp/litelogos/issues"
        }
    }
}
