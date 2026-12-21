package com.pulse.verification

import android.content.res.Configuration
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

private data class Token(
    val name: String,
    val resourceId: Int
)

private val tokens = listOf(
    Token("Primary", R.color.schemes_primary),
    Token("On Primary", R.color.schemes_on_primary),
    Token("Primary Container", R.color.schemes_primary_container),
    Token("On Primary Container", R.color.schemes_on_primary_container),

    Token("Secondary", R.color.schemes_secondary),
    Token("On Secondary", R.color.schemes_on_secondary),
    Token("Secondary Container", R.color.schemes_secondary_container),
    Token("On Secondary Container", R.color.schemes_on_secondary_container),

    Token("Surface", R.color.schemes_surface),
    Token("On Surface", R.color.schemes_on_surface),
    Token("Surface Variant", R.color.schemes_surface_variant),
    Token("On Surface Variant", R.color.schemes_on_surface_variant),

    Token("Surface Container", R.color.schemes_surface_container),
    Token("Surface Container Low", R.color.schemes_surface_container_low),
    Token("Surface Container High", R.color.schemes_surface_container_high),

    Token("Outline", R.color.schemes_outline),
    Token("Outline Variant", R.color.schemes_outline_variant)
)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            PulseVerificationScreen()
        }
    }
}

@Composable
private fun PulseVerificationScreen() {
    var darkMode by remember { mutableStateOf(false) }

    val context = LocalContext.current

    val modeContext = remember(context, darkMode) {
        val configuration =
            Configuration(context.resources.configuration).apply {
                uiMode =
                    (uiMode and Configuration.UI_MODE_NIGHT_MASK.inv()) or
                            if (darkMode) Configuration.UI_MODE_NIGHT_YES
                            else Configuration.UI_MODE_NIGHT_NO
            }

        context.createConfigurationContext(configuration)
    }

    // Resolve colors from the selected Pulse resource mode.
    fun pulseColor(resourceId: Int): Color {
        return Color(modeContext.getColor(resourceId))
    }

    val surface = pulseColor(R.color.schemes_surface)
    val onSurface = pulseColor(R.color.schemes_on_surface)
    val primary = pulseColor(R.color.schemes_primary)
    val onPrimary = pulseColor(R.color.schemes_on_primary)
    val surfaceContainerHigh =
        pulseColor(R.color.schemes_surface_container_high)
    val outline = pulseColor(R.color.schemes_outline)

    MaterialTheme {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(surface)
                .padding(24.dp)
        ) {
            Text(
                text = "Pulse Android Verification",
                style = MaterialTheme.typography.headlineMedium,
                color = onSurface
            )

            Spacer(Modifier.height(16.dp))

            Row {
                Text(
                    text = "Dark mode",
                    color = onSurface,
                    modifier = Modifier.weight(1f)
                )

                Switch(
                    checked = darkMode,
                    onCheckedChange = { darkMode = it },
                    colors = SwitchDefaults.colors(
                        checkedTrackColor = primary,
                        checkedThumbColor = onPrimary,
                        uncheckedTrackColor = surfaceContainerHigh,
                        uncheckedThumbColor = outline,
                        uncheckedBorderColor = outline
                    )
                )
            }

            Spacer(Modifier.height(24.dp))

            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                items(tokens) { token ->

                    val androidColor =
                        modeContext.getColor(token.resourceId)

                    val color = Color(androidColor)

                    Column {
                        Text(
                            text = token.name,
                            style = MaterialTheme.typography.bodyMedium,
                            color = onSurface
                        )

                        Spacer(Modifier.height(8.dp))

                        Box(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(64.dp)
                                .background(
                                    color,
                                    RoundedCornerShape(8.dp)
                                )
                        )

                        Spacer(Modifier.height(4.dp))

                        Text(
                            text = "#%08X".format(androidColor),
                            style = MaterialTheme.typography.bodySmall,
                            color = onSurface
                        )
                    }
                }
            }
        }
    }
}