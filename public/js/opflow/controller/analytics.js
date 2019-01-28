/**
 * /analytics.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'opflow/model/analytics',
    'text!opflow/view/analytics/app-content-header.html',
    'text!opflow/view/analytics/tray-rationalization-template.html'
], function(
    $,
    hbr,
    lodash,
    analytics,
    headerTemplate,
    trayRationalizationTemplate
) {

    var compiledTrayRationalization = hbr.compile(trayRationalizationTemplate);
    
    var init = function() {
        var $contentAppHeading = $('#content-app-heading');

        var compiledHeaderTemplate = hbr.compile(headerTemplate);
        $contentAppHeading.html(compiledHeaderTemplate);
    };
    
    init();

    // Public API
    return {};

});