'use strict';

const build = require('@microsoft/sp-build-web');

build.addSuppression(`Warning - [sass] The local CSS class 'ms-Grid' is not camelCase and will not be type-safe.`);

// Suprimir el warning de Webpack para assets
build.addSuppression(/\[webpack\] 'dist':/);

// Configurar Webpack 5 para manejar fuentes correctamente
build.configureWebpack.mergeConfig({
  additionalConfiguration: (generatedConfiguration) => {
    // Agregar regla para fuentes
    generatedConfiguration.module.rules.push({
      test: /\.(woff|woff2|eot|ttf|otf)$/i,
      type: 'asset/resource',
    });

    // Agregar regla para imágenes (webp, png, jpg, etc.)
    generatedConfiguration.module.rules.push({
      test: /\.(png|jpg|jpeg|gif|webp|svg)$/i,
      type: 'asset/resource',
    });

    return generatedConfiguration;
  }
});

var getTasks = build.rig.getTasks;
build.rig.getTasks = function () {
  var result = getTasks.call(build.rig);

  result.set('serve', result.get('serve-deprecated'));

  return result;
};

build.initialize(require('gulp'));
