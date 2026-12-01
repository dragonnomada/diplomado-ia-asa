import numpy
import pandas

from sklearn import cluster
from sklearn import preprocessing

def feature_selection(data, x_columns=[], y_columns=[], 
                      INT_USE_CLUSTER = False, 
                      INT_SCALE = 0,
                      INT_MAX_CLUSTER = 5, 
                      INT_FACTOR_CONTINOUS = 10, 
                      INT_CAT_USE_OUTCOME = False,
                      FLOAT_SCALE = 0,
                      CAT_ONE_HOT = False,
                      CAT_USE_CLUSTER = False,
                      CAT_N_CLUSTER = None,
                      CAT_N_FACTOR = 2,
                      CAT_USE_OUTCOME = False,
                      OUTALL = False,
                     ):

    SCALES = (None, "standard", "minmax", "log")
    
    data = data[list(x_columns)+list(y_columns)].copy()
    
    data_x = data.loc[:, x_columns]
    data_y = data.loc[:, y_columns]
    
    data_x_int = data_x.T[data_x.dtypes == numpy.int64].T
    data_x_float = data_x.T[data_x.dtypes == numpy.float64].T
    try:
        data_x_str = data_x.T[
            ~((data_x.dtypes == numpy.int64) \
              | (data_x.dtypes == numpy.float64))
        ].T
    except:
        data_x_str = pandas.DataFrame()

    # Características enteras
    
    X_int = []

    if len(data_x_int.columns) > 0:
        if INT_USE_CLUSTER:
            for column in data_x_int.columns:
                xi = data_x_int[column]
                n_clases = max(min(INT_MAX_CLUSTER, len(xi.unique())), 2)
            
                if n_clases > INT_FACTOR_CONTINOUS:
                    X_int.append(
                        (xi - xi.mean()) / xi.std()
                    )
                    continue
            
                if INT_CAT_USE_OUTCOME:
                    As = preprocessing.StandardScaler().fit_transform(
                        pandas.concat([xi, data_y], axis=1)
                    )
                else:
                    As = preprocessing.StandardScaler().fit_transform(
                        pandas.concat([xi], axis=1)
                    )
                #print(As)
                clu = pandas.Series(
                    cluster.KMeans(n_clusters=n_clases).fit(As).labels_, index=xi.index
                )
                #print(clu)
                X_int.append(clu)
        else:
            for column in data_x_int:
                xi = pandas.Series(data_x_int[column], dtype=float)
                scale = None
                try:
                    scale = SCALES[INT_SCALE]
                except:
                    pass
                if scale is None:
                    xz = xi
                elif scale == "standard":
                    xz = (xi - xi.mean()) / xi.std()
                elif scale == "minmax":
                    xz = (xi - xi.min()) / (xi.max() - xi.min())
                elif scale == "log":
                    a = 1 + (xi - xi.min())
                    xz = numpy.log(a)
                #print(xz)
                X_int.append(xz)
        
        X_int = pandas.DataFrame(X_int, index=data_x_int.columns).T
    else:
        X_int = pandas.DataFrame()

    # Características continuas
    
    X_float = []

    if len(data_x_float.columns) > 0:
        for column in data_x_float:
            xi = pandas.Series(data_x_float[column], dtype=float)
            scale = None
            try:
                scale = SCALES[FLOAT_SCALE]
            except:
                pass
            if scale is None:
                xz = xi
            elif scale == "standard":
                xz = (xi - xi.mean()) / xi.std()
            elif scale == "minmax":
                xz = (xi - xi.min()) / (xi.max() - xi.min())
            elif scale == "log":
                a = 1 + (xi - xi.min())
                xz = numpy.log(a)
            #print(xz)
            X_float.append(xz)
            
        X_float = pandas.DataFrame(X_float, index=data_x_float.columns).T
    else:
        X_float = pandas.DataFrame()
    
    # Características categóricas

    X_str = []

    if len(data_x_str.columns) > 0:
        #print(data_x_str, len(data_x_str))
        #raise Exception("Error")
        for column in data_x_str.columns:
            xi = data_x_str[column]
            n_clases = len(xi.unique())
        
            dummies = pandas.get_dummies(xi, dtype=int, prefix=xi.name)
        
            if CAT_ONE_HOT:
                max_clase = xi.value_counts().index[0]
                # print(max_clase)
                dummies = dummies.drop(f"{xi.name}_{max_clase}", axis=1)
        
            for column_dummy in dummies.columns:
                X_str.append(dummies[column_dummy])
        
        X_str = pandas.DataFrame(X_str).T
    
        X_cat = X_str
        
        n_columns = len(X_str.columns)
        
        if CAT_USE_CLUSTER:
            if CAT_USE_OUTCOME:
                As = preprocessing.StandardScaler().fit_transform(
                    pandas.concat([X_str, data_y], axis=1)
                )
            else:
                As = preprocessing.StandardScaler().fit_transform(
                    pandas.concat([X_str], axis=1)
                )
            #print(As)
            n_clases = CAT_N_CLUSTER
            if CAT_N_CLUSTER is None:
                n_clases = int(numpy.ceil(CAT_N_FACTOR * n_columns))
            clu = pandas.Series(cluster.KMeans(n_clusters=n_clases).fit(As).labels_)
            #print(n_clases)
            #print(clu)
            X_str = pandas.DataFrame(clu, columns=["clu_str"])
    else:
        X_cat = None
        X_str = pandas.DataFrame()
    
    X = pandas.concat([X_int, X_float, X_str], axis=1)

    for column in X.columns:
        xj = X[column]
        if xj.isna().sum() > 0:
            X[column] = xj.fillna(xj.median()) # Imputación de la mediana
    
    if OUTALL:
        return (X, X_int, X_float, X_cat, X_str)
    
    return X
    