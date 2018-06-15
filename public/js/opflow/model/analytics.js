

/**
 * /analytics.html page.
 */
define([
    'jquery',
    'handlebars'
], function(
    $,
    hbr
    ) {
    
    var init = function() {
        var replace_analytics = $('.all_analytics');


        replace_analytics.on('click','.page_changer',function(e) {
            var table_selected = document.getElementById("analytic_selector").value;
            if (table_selected == 0) {
                ClearObjects();
            } else if (table_selected == 1) {
                ClearObjects();
                document.getElementById("admin_page_selector").style.display = "block";
            }/* else if (table_selected == 2) {
                ClearObjects();
                document.getElementById("surgery_page_selector").style.display = "block";
            } else if (table_selected == 3) {
                ClearObjects();
                document.getElementById("special_page_selector").style.display = "block";
            }*/
        });

        replace_analytics.on('click','.admin_page_selector',function(e) {
            var table_selected = document.getElementById("admin_selector").value;
            if (table_selected == 0) {
                ClearObjects();
                document.getElementById("admin_page_selector").style.display = "block";
            } else if (table_selected == 1) {
                ClearObjects();
                document.getElementById("admin_analytics_1").style.display = "block";
                document.getElementById("admin_page_selector").style.display = "block";
            } else if (table_selected == 2) {
                ClearObjects();
                document.getElementById("admin_analytics_2").style.display = "block";
                document.getElementById("admin_page_selector").style.display = "block";
            } else if (table_selected == 3) {
                ClearObjects();
                document.getElementById("admin_analytics_3").style.display = "block";
                document.getElementById("admin_page_selector").style.display = "block";
            }  else if (table_selected == 4) {
                ClearObjects();
                document.getElementById("admin_analytics_4").style.display = "block";
                document.getElementById("admin_page_selector").style.display = "block";
            } else if (table_selected  == 5) {
                ClearObjects();
                document.getElementById("admin_analytics_5").style.display = "block";
                document.getElementById("admin_page_selector").style.display = "block";
            }
        });

        replace_analytics.on('click','.surgery_page_selector',function(e) {
            /*var table_selected = document.getElementById("surgery_selector").value;
            if (table_selected == 0) {
                ClearObjects();
                document.getElementById("surgery_page_selector").style.display = "block";
            } else if (table_selected == 1) {
                ClearObjects();
                document.getElementById("surgery_analytics_1").style.display = "block";
                document.getElementById("surgery_page_selector").style.display = "block";
            } else if (table_selected == 2) {
                ClearObjects();
                document.getElementById("surgery_analytics_2").style.display = "block";
                document.getElementById("surgery_page_selector").style.display = "block";
            } else if (table_selected == 3) {
                ClearObjects();
                document.getElementById("surgery_analytics_3").style.display = "block";
                document.getElementById("surgery_page_selector").style.display = "block";
            }  else if (table_selected == 4) {
                ClearObjects();
                document.getElementById("surgery_analytics_4").style.display = "block";
                document.getElementById("surgery_page_selector").style.display = "block";
            } else if (table_selected == 5) {
                ClearObjects();
                document.getElementById("surgery_analytics_5").style.display = "block";
                document.getElementById("surgery_page_selector").style.display = "block";
            }*/
        });

        replace_analytics.on('click','.special_page_selector',function(e) {
            /*var table_selected = document.getElementById("special_selector").value;
            if (table_selected == 0) {
                ClearObjects();
                document.getElementById("special_page_selector").style.display = "block";
            } else if (table_selected == 1) {
                ClearObjects();
                document.getElementById("special_analytics_1").style.display = "block";
                document.getElementById("special_page_selector").style.display = "block";
            } else if (table_selected == 2) {
                ClearObjects();
                document.getElementById("special_analytics_2").style.display = "block";
                document.getElementById("special_page_selector").style.display = "block";
            } else if (table_selected == 3) {
                ClearObjects();
                document.getElementById("special_analytics_3").style.display = "block";
                document.getElementById("special_page_selector").style.display = "block";
            }  else if (table_selected == 4) {
                ClearObjects();
                document.getElementById("special_analytics_4").style.display = "block";
                document.getElementById("special_page_selector").style.display = "block";
            }*/
        });

    };

    function ClearObjects() {
        document.getElementById("surgery_page_selector").style.display = "none";
        document.getElementById("special_page_selector").style.display = "none";
        document.getElementById("admin_page_selector").style.display = "none";
        /*document.getElementById("special_analytics_1").style.display = "none";
        document.getElementById("special_analytics_2").style.display = "none";
        document.getElementById("special_analytics_3").style.display = "none";
        document.getElementById("special_analytics_4").style.display = "none";
        document.getElementById("surgery_analytics_1").style.display = "none";
        document.getElementById("surgery_analytics_2").style.display = "none";
        document.getElementById("surgery_analytics_3").style.display = "none";
        document.getElementById("surgery_analytics_4").style.display = "none";
        document.getElementById("surgery_analytics_5").style.display = "none";*/
        document.getElementById("admin_analytics_1").style.display = "none";
        document.getElementById("admin_analytics_2").style.display = "none";
        document.getElementById("admin_analytics_3").style.display = "none";
        document.getElementById("admin_analytics_4").style.display = "none";
        document.getElementById("admin_analytics_5").style.display = "none";
    }

    init();

    // Public API
    return {};

});