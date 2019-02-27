/**
 * /useradmin.html page.
 */
define(['jquery', 
        'handlebars', 
        'moment',
        'datepicker',
        'opflow/model/administration',
        'text!opflow/view/tray-rationalization/tray-configuration-header.html', 
        'text!opflow/view/tray-rationalization/tray-configuration-list.html',  
        'text!opflow/view/tray-rationalization/tray-comparison-header.html', 
        'text!opflow/view/tray-rationalization/tray-comparison-list.html',  
        'text!opflow/view/tray-rationalization/tray-detail-header.html', 
        'text!opflow/view/tray-rationalization/tray-detail-list.html' ], 
    function($, hbr, moment, datepicker, admin, 
        configurationHeadertemplate, configurationListTemplate, 
        comparisonHeadertemplate, comparisonListTemplate, 
        detailHeadertemplate, detailListTemplate) {

        var compiledConfigHdr = hbr.compile(configurationHeadertemplate);
        var compiledConfigList = hbr.compile(configurationListTemplate);
        var compiledCompareHdr = hbr.compile(comparisonHeadertemplate);
        var compiledCompareList = hbr.compile(comparisonListTemplate);
        var compiledDetailHdr = hbr.compile(detailHeadertemplate);
        var compiledDetailList = hbr.compile(detailListTemplate);

    /**
     * Initialize the page.
     * @return void
     */
    var init = function() {

        $("#content-app-heading").on("click",
            '#searchButton',
            function() {
                searchUsersByOption();
            });

        refreshPage();
    };

    var refreshPage = function () {

        admin.getTrayRationalization(function(data) {
            
            // Asynchronously load and compile the content-app-header template for this page.
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledConfigHdr(context));
        });
    };

    // Initialize the page.
    init();

    // Public API
    return {};
});